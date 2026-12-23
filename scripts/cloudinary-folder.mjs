import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { pathToFileURL } from "node:url";

const folder = "osama-portfolio";
const role = "cld::role::folder::contributor";

async function failure(response, path) {
  const prefix =
    "HTTP " + response.status + " for " + path.split("/")[1] + ". ";
  if (response.status === 401) {
    const body = await response.json().catch(() => null);
    const reason = String(
      body?.error?.message || response.headers?.get("x-cld-error") || "",
    );
    if (
      /unknown cloud|invalid cloud|cloud name|cloud not found|disabled cloud|cloud disabled/i.test(
        reason,
      )
    )
      return (
        prefix +
        "Check Cloud name. Copy it from the same active product environment as the admin key."
      );
    if (
      /api secret|invalid signature|wrong signature|incorrect signature|invalid password/i.test(
        reason,
      )
    )
      return (
        prefix +
        "Check Admin API secret. Copy the secret from the admin key row, not the portfolio row."
      );
    if (
      /unknown api.key|invalid api.key|disabled api.key|api.key.*(?:not found|disabled|invalid)/i.test(
        reason,
      )
    )
      return (
        prefix +
        "Check Admin API key. Confirm it is active in the selected cloud."
      );
    return (
      prefix +
      "Authentication rejected. Copy Cloud name and a matching active admin key/secret pair from the same environment."
    );
  }
  if (response.status === 403)
    return (
      prefix +
      "Access denied. Check the admin role and any Admin API IP restrictions."
    );
  return prefix + "Check the folder and Cloudinary setup.";
}

export async function grant(
  { cloud, target, admin, secret },
  request = fetch,
  confirm,
) {
  if (
    !secret ||
    secret === admin ||
    secret === target ||
    /^cloudinary:\/\//i.test(secret) ||
    /[•*\s]/.test(secret) ||
    /["']/.test(secret)
  )
    throw Error(
      "Copy the actual Admin API secret only, without quotes, masking symbols or a URL.",
    );
  if (
    !/^[a-z0-9_-]+$/i.test(cloud) ||
    ![admin, target].every((k) => /^\d+$/.test(k)) ||
    admin === target ||
    !secret
  )
    throw Error("Check the cloud name and the two distinct keys.");
  const base = "https://api.cloudinary.com/v1_1/" + cloud;
  const headers = {
    Authorization:
      "Basic " + Buffer.from(admin + ":" + secret).toString("base64"),
    "Content-Type": "application/json",
  };
  async function call(path, body) {
    const response = await request(base + path, {
      redirect: "error",
      headers,
      method: body ? "POST" : "GET",
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw Error(await failure(response, path));
    return response;
  }
  const { folders } = await (await call("/folders")).json();
  const id = folders.find((f) => f.path === folder)?.external_id;
  if (!id)
    throw Error("Create osama-portfolio at the root of Media Library first.");
  const path = "/folder_operations/invite/" + encodeURIComponent(id);
  const assigned = async () => {
    const result = await (await call(path)).json();
    function contains(entry) {
      if (!entry || typeof entry !== "object") return false;
      const principal = entry.principal ?? entry;
      if (
        principal.type === "apiKey" &&
        String(principal.id) === target &&
        Array.isArray(entry.roles) &&
        entry.roles.some((r) => r === role || r?.id === role)
      )
        return true;
      return Object.values(entry).some(contains);
    }
    return contains(result);
  };
  if (await assigned()) return "Already assigned.";
  if (confirm && !(await confirm())) return "Cancelled. No changes made.";
  await call(path, {
    principal: { type: "apiKey", id: target },
    operation: "add",
    roles: [role],
  });
  return (await assigned())
    ? "Contributor verified on osama-portfolio."
    : "Request accepted but could not verify the returned role. Do not repeat before checking.";
}

async function run() {
  if (!process.stdin.isTTY || !process.stdout.isTTY)
    throw Error("Use an interactive terminal.");
  let mute = false;
  const output = new Writable({
    write(chunk, _, done) {
      if (!mute) process.stdout.write(chunk);
      done();
    },
  });
  const rl = createInterface({
    input: process.stdin,
    output,
    terminal: true,
    historySize: 0,
  });
  const ask = async (label) => (await rl.question(label)).trim();
  try {
    const cloud = await ask("Cloud name: ");
    const target = await ask("Portfolio API key (Media Library User only): ");
    const admin = await ask("Separate admin API key for setup: ");
    console.log("Admin API secret (hidden, paste then press Enter)");
    mute = true;
    const secret = await ask("");
    mute = false;
    const confirm = async () => {
      console.log("Admin authentication and folder lookup succeeded.");
      const answer = await ask(
        "Grant Contributor to key ending " +
          target.slice(-4) +
          " on " +
          cloud +
          "/osama-portfolio? Type YES: ",
      );
      return answer === "YES";
    };
    console.log(await grant({ cloud, target, admin, secret }, fetch, confirm));
  } finally {
    rl.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  run().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { parseEnv } from "node:util";
import { pathToFileURL } from "node:url";

export function configure(text, { cloud, key, uid, secret }) {
  if (!parseEnv(text).FIREBASE_API_KEY)
    throw Error("Run npm run setup:firebase first.");
  if (!/^[a-z0-9_-]+$/i.test(cloud))
    throw Error("Copy the cloud name from Cloudinary.");
  if (!/^\d{10,20}$/.test(key) || !key.endsWith("2646"))
    throw Error(
      "Use the portfolio key ending in 2646. Never use a Master Admin key.",
    );
  if (!/^[A-Za-z0-9_-]{10,128}$/.test(uid))
    throw Error(
      "Copy User UID from Firebase Authentication, not the email address.",
    );
  if (!/^[\w-]{12,128}$/.test(secret) || secret === key)
    throw Error(
      "Paste the portfolio API secret, without quotes or masking dots.",
    );
  const vars = {
    FIREBASE_ADMIN_UID: uid,
    CLOUDINARY_CLOUD_NAME: cloud,
    CLOUDINARY_API_KEY: key,
    CLOUDINARY_API_SECRET: secret,
  };
  const lines = text
    .split(/\r?\n/)
    .filter(
      (line) =>
        !Object.hasOwn(vars, line.match(/^\s*(?:export\s+)?(\w+)\s*=/)?.[1]),
    );
  return [
    ...lines,
    ...Object.entries(vars).map(([k, v]) => k + "=" + v),
    "",
  ].join("\n");
}

async function run() {
  if (!process.stdin.isTTY || !process.stdout.isTTY)
    throw Error("Run in an interactive terminal.");
  const path = ".env.local";
  const text = existsSync(path) ? readFileSync(path, "utf8") : "";
  if (!parseEnv(text).FIREBASE_API_KEY)
    throw Error("Run npm run setup:firebase first.");
  let hidden = false;
  const output = new Writable({
    write(chunk, _, done) {
      if (!hidden) process.stdout.write(chunk);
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
    const key = await ask("Portfolio API key ending in 2646: ");
    const uid = await ask("Firebase Authentication User UID: ");
    console.log(
      "Portfolio API secret for key ending in 2646 (hidden). Paste then press Enter.",
    );
    hidden = true;
    const secret = await ask("");
    const config = configure(text, { cloud, key, uid, secret });
    writeFileSync(path, config, { mode: 0o600 });
    console.log(
      "Cloudinary settings saved locally. Run npm start to test an upload.",
    );
  } finally {
    rl.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  run().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });

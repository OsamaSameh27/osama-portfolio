import { readFile } from "node:fs/promises";
import { JWT } from "google-auth-library";
import { dates } from "../lib/report-fields.mjs";
import { loadReport } from "../lib/reporting.mjs";

const builtIn = ["etqan", "dawrak", "summariiq", "time-lens", "herfa"];
let client;
async function serviceToken(env) {
  if (!client) {
    const key = JSON.parse(
      env.GA4_SERVICE_ACCOUNT_JSON ||
        (env.GA4_SERVICE_ACCOUNT_BASE64 &&
          Buffer.from(env.GA4_SERVICE_ACCOUNT_BASE64.trim(), "base64").toString("utf8")) ||
        (await readFile(env.GA4_SERVICE_ACCOUNT_FILE, "utf8")),
    );
    if (
      key.type !== "service_account" ||
      !key.client_email?.endsWith(".iam.gserviceaccount.com") ||
      !key.private_key
    )
      throw Error("credentials");
    client = new JWT({
      email: key.client_email,
      key: key.private_key,
      scopes: ["https://www.googleapis.com/auth/analytics.readonly"],
    });
  }
  const { token } = await client.getAccessToken();
  if (!token) throw Error("credentials");
  return token;
}
function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const time = Date.parse(value);
  return (
    Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
  );
}
export function createHandler(getToken = serviceToken, env = process.env) {
  return async function analytics(req, res) {
    res.setHeader("Cache-Control", "private, no-store");
    const fail = (status, code) => res.status(status).json({ code });
    if (req.method !== "POST") return fail(405, "method");
    const idToken = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
    if (!idToken) return fail(401, "login");
    const { start, end, slug, slugs = [] } = req.body ?? {};
    const projects =
      Array.isArray(slugs) &&
      slugs.length <= 100 &&
      slugs.every((v) => typeof v === "string" && /^[a-z0-9-]{1,80}$/.test(v))
        ? [...new Set([...builtIn, ...slugs])]
        : builtIn;
    if (
      !validDate(start) ||
      !validDate(end) ||
      !dates(start, end).length ||
      typeof slug !== "string" ||
      (slug && !projects.includes(slug))
    )
      return fail(400, "filter");
    const { FIREBASE_API_KEY: key, FIREBASE_ADMIN_UID: uid } = env;
    const project = env.FIREBASE_PROJECT_ID || "osama-portfolio-2fa6d";
    const property =
      env.GA4_PROPERTY_ID ||
      (project === "osama-portfolio-2fa6d" ? "571472971" : "");
    if (!key || !uid || !/^\d{1,16}$/.test(property))
      return fail(503, "config");
    try {
      const userResponse = await fetch(
        "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" +
          encodeURIComponent(key),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
          signal: AbortSignal.timeout(8000),
        },
      );
      if (!userResponse.ok) return fail(401, "login");
      const user = (await userResponse.json()).users?.[0];
      if (!user || user.disabled || user.localId !== uid)
        return fail(403, "owner");
      const admin = await fetch(
        "https://firestore.googleapis.com/v1/projects/" +
          encodeURIComponent(project) +
          "/databases/(default)/documents/admins/" +
          encodeURIComponent(uid),
        {
          headers: { Authorization: "Bearer " + idToken },
          signal: AbortSignal.timeout(8000),
          cache: "no-store",
        },
      );
      if (!admin.ok)
        return fail(
          admin.status === 401 ? 401 : 403,
          admin.status === 401 ? "login" : "owner",
        );
    } catch {
      return fail(502, "unavailable");
    }
    if (!env.GA4_SERVICE_ACCOUNT_JSON && !env.GA4_SERVICE_ACCOUNT_FILE)
      return fail(503, "config");
    let token;
    try {
      token = await getToken(env);
    } catch {
      return fail(503, "credentials");
    }
    try {
      const report = await loadReport(
        property,
        { start, end, slug },
        projects,
        token,
      );
      return res.status(200).json({ property, report });
    } catch (e) {
      if (e.message === "429") return fail(429, "quota");
      if (["403", "404"].includes(e.message)) return fail(403, "access");
      if (e.message === "401") return fail(503, "credentials");
      return fail(502, "unavailable");
    }
  };
}
export default createHandler();

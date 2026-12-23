import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
const path = ".env.local";
const env = existsSync(path) ? readFileSync(path, "utf8") : "";
const prompt = createInterface({
  input: process.stdin,
  output: process.stdout,
});
const key = (
  await prompt.question("Paste Firebase Web apiKey only, then press Enter: ")
).trim();
prompt.close();
if (!/^AIza[\w-]{35}$/.test(key))
  throw Error("Invalid key format. The file was not changed.");
const lines = env
  .split(/\r?\n/)
  .filter((line) => !/^\s*(?:export\s+)?FIREBASE_API_KEY\s*=/.test(line));
writeFileSync(path, [...lines, "FIREBASE_API_KEY=" + key, ""].join("\n"), {
  mode: 0o600,
});
console.log("Saved in .env.local. Restart npm start to connect.");

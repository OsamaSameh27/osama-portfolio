import { writeFileSync, existsSync } from "node:fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const env = process.env;
const firebase = {
  apiKey: env.FIREBASE_API_KEY || "",
  projectId: env.FIREBASE_PROJECT_ID || "",
  appId: env.FIREBASE_APP_ID || "",
};
if (
  Object.values(firebase).some(Boolean) &&
  !Object.values(firebase).every(Boolean)
)
  throw Error("Incomplete Firebase web configuration");
const settings = { firebase, cloud: env.CLOUDINARY_CLOUD_NAME || "" };
writeFileSync(
  "src/runtime-config.ts",
  "export const settings = " + JSON.stringify(settings) + ";\n",
);

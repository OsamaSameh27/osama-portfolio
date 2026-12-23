import { writeFileSync, existsSync } from "node:fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const env = process.env;
const project = "osama-portfolio-2fa6d";
const projectId = env.FIREBASE_PROJECT_ID || project;
const own = projectId === project;
const firebase = {
  apiKey: env.FIREBASE_API_KEY || "",
  projectId,
  appId:
    env.FIREBASE_APP_ID ||
    (own ? "1:856710763541:web:28579829026368396f6a1c" : ""),
  authDomain: env.FIREBASE_AUTH_DOMAIN || projectId + ".firebaseapp.com",
  measurementId: env.FIREBASE_MEASUREMENT_ID || (own ? "G-E2H1ZLMGE1" : ""),
  messagingSenderId:
    env.FIREBASE_MESSAGING_SENDER_ID || (own ? "856710763541" : ""),
  storageBucket:
    env.FIREBASE_STORAGE_BUCKET || projectId + ".firebasestorage.app",
};
if (firebase.apiKey && !firebase.appId) throw Error("Missing Firebase app ID");
const settings = { firebase, cloud: env.CLOUDINARY_CLOUD_NAME || "" };
writeFileSync(
  "src/runtime-config.ts",
  "export const settings = " + JSON.stringify(settings) + ";\n",
);

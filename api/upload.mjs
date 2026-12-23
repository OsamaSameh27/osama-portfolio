import { createHash } from "node:crypto";
export default async function upload(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const fail = (status) => res.status(status).json({ error: true });
  if (req.method !== "POST") return fail(405);
  const {
    FIREBASE_API_KEY: key,
    FIREBASE_ADMIN_UID: uid,
    CLOUDINARY_CLOUD_NAME: cloud,
    CLOUDINARY_API_KEY: apiKey,
    CLOUDINARY_API_SECRET: secret,
  } = process.env;
  if (!key || !uid || !cloud || !apiKey || !secret) return fail(503);
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return fail(401);
  try {
    const lookup = await fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" +
        encodeURIComponent(key),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token }),
      },
    );
    if (!lookup.ok) return fail(401);
    const user = (await lookup.json()).users?.[0];
    if (user?.localId !== uid || user.disabled) return fail(403);
    const file = req.body?.file;
    if (
      typeof file !== "string" ||
      file.length > 2900000 ||
      !/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/.test(file)
    )
      return fail(400);
    const timestamp = String(Math.floor(Date.now() / 1000));
    const params = { asset_folder: "osama-portfolio", timestamp };
    const signature = createHash("sha256")
      .update(
        "asset_folder=" +
          params.asset_folder +
          "&timestamp=" +
          timestamp +
          secret,
      )
      .digest("hex");
    const result = await fetch(
      "https://api.cloudinary.com/v1_1/" +
        encodeURIComponent(cloud) +
        "/image/upload",
      {
        method: "POST",
        body: new URLSearchParams({
          ...params,
          signature,
          api_key: apiKey,
          file,
        }),
      },
    );
    if (!result.ok) {
      const code =
        {
          401: "credentials",
          403: "folder",
          400: "rejected",
          420: "quota",
          429: "quota",
        }[result.status] || "upstream";
      return res.status(502).json({ error: true, code });
    }
    const { secure_url, format } = await result.json();
    if (
      !["jpg", "jpeg", "png", "webp"].includes(format) ||
      !secure_url?.startsWith(
        "https://res.cloudinary.com/" + cloud + "/image/upload/",
      )
    )
      return fail(422);
    return res.status(200).json({ url: secure_url });
  } catch {
    return fail(502);
  }
}

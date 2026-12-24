export default async function studio(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const fail = (status) => res.status(status).json({ error: true });
  if (req.method !== "POST") return fail(405);
  const { FIREBASE_API_KEY: key, FIREBASE_ADMIN_UID: uid } = process.env;
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return fail(401);
  if (!key || !uid) return fail(503);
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
    return res.status(200).json({ authorized: true });
  } catch {
    return fail(503);
  }
}

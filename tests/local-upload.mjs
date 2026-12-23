import { test } from "node:test";
import assert from "node:assert/strict";
import { parseEnv } from "node:util";
import { once } from "node:events";
import { configure } from "../scripts/setup-cloudinary.mjs";
import { uploadServer } from "../scripts/dev-upload.mjs";
const creds = {
  cloud: "demo",
  key: "111111111112646",
  secret: "fake-setup-secret",
  uid: "mock-admin-uid",
};
test("local setup preserves Firebase and refuses unrelated keys", () => {
  const input = "FIREBASE_API_KEY=existing\r\nCLOUDINARY_API_KEY=old\r\n";
  const result = configure(input, creds);
  assert.equal(parseEnv(result).FIREBASE_API_KEY, "existing");
  assert.equal(parseEnv(result).CLOUDINARY_API_SECRET, creds.secret);
  assert.equal(result.match(/CLOUDINARY_API_KEY=/g).length, 1);
  assert.throws(() => configure(input, { ...creds, key: "000000000000" }));
  assert.throws(() => configure(input, { ...creds, secret: "******" }));
  assert.throws(() => configure("", creds));
});
test("local endpoint forwards authenticated images, never returns private credentials", async (t) => {
  const original = { ...process.env };
  Object.assign(process.env, {
    FIREBASE_API_KEY: "mock",
    CLOUDINARY_CLOUD_NAME: creds.cloud,
    CLOUDINARY_API_KEY: creds.key,
    CLOUDINARY_API_SECRET: creds.secret,
    FIREBASE_ADMIN_UID: creds.uid,
  });
  const server = uploadServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => {
    server.close();
    process.env = original;
  });
  const client = fetch;
  let denied = false;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.includes("accounts:lookup"))
      return Response.json({ users: [{ localId: creds.uid }] });
    assert.equal(options.body.get("asset_folder"), "osama-portfolio");
    assert.equal(options.body.get("api_key"), creds.key);
    if (denied)
      return Response.json({ message: creds.secret }, { status: 403 });
    return Response.json({
      format: "png",
      secure_url: "https://res.cloudinary.com/demo/image/upload/example.png",
    });
  });
  const submit = (body, auth = true) =>
    client("http://127.0.0.1:" + server.address().port + "/api/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(auth ? { Authorization: "Bearer fake" } : {}),
      },
      body,
    });
  const payload = JSON.stringify({ file: "data:image/png;base64,QQ==" });
  assert.equal((await submit(payload, false)).status, 401);
  assert.equal((await submit("{")).status, 400);
  assert.equal((await submit(payload)).status, 200);
  denied = true;
  assert.deepEqual(await (await submit(payload)).json(), {
    error: true,
    code: "folder",
  });
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import upload from "../api/upload.mjs";
test("studio HTML is excluded from indexing and contains no editor data", () => {
  const html = readFileSync("dist/browser/admin/index.html", "utf8");
  assert.match(html, /noindex,nofollow/);
  assert.doesNotMatch(
    html,
    /CLOUDINARY_API_SECRET|FIREBASE_ADMIN_UID|type="password"/,
  );
});
test("upload route checks configuration, account, image type and delivery URL", async (t) => {
  const env = {
    FIREBASE_API_KEY: "mock",
    FIREBASE_ADMIN_UID: "owner",
    CLOUDINARY_CLOUD_NAME: "demo",
    CLOUDINARY_API_KEY: "mock",
    CLOUDINARY_API_SECRET: "mock-secret",
  };
  const original = { ...process.env };
  t.after(() => {
    for (const k of Object.keys(env)) {
      if (original[k] === undefined) delete process.env[k];
      else process.env[k] = original[k];
    }
  });
  const req = {
    headers: {},
    method: "POST",
    body: { file: "data:image/jpeg;base64,QQ==" },
  };
  const res = {
    setHeader() {},
    status(code) {
      this.code = code;
      return this;
    },
    json(body) {
      this.data = body;
      return this.code;
    },
  };
  const send = () => upload(req, res);
  delete process.env.FIREBASE_ADMIN_UID;
  assert.equal(await send(), 401);
  Object.assign(process.env, env);
  assert.equal(await send(), 401);
  req.headers.authorization = "Bearer mock";
  let id = "other",
    uploads = 0;
  const url = "https://res.cloudinary.com/demo/image/upload/photo.jpg";
  t.mock.method(globalThis, "fetch", async (endpoint, opts) => {
    if (endpoint.includes("accounts:lookup"))
      return Response.json({ users: [{ localId: id }] });
    uploads++;
    assert.equal(opts.body.get("asset_folder"), "osama-portfolio");
    assert.equal(opts.body.has("folder"), false);
    assert.match(opts.body.get("signature"), /^[0-9a-f]{64}$/);
    assert.ok(!opts.body.toString().includes("mock-secret"));
    return Response.json({ secure_url: url, format: "jpg" });
  });
  assert.equal(await send(), 403);
  id = "owner";
  req.body.file = "data:video/mp4;base64,QQ==";
  assert.equal(await send(), 400);
  assert.equal(uploads, 0);
  req.body.file = "data:image/jpeg;base64,QQ==";
  assert.equal(await send(), 200);
  assert.equal(res.data.url, url);
  assert.equal(uploads, 1);
});

import studio from "../api/studio.mjs";
test("studio checks Firebase identity before opening the editor", async (t) => {
  const req = { method: "POST", headers: {} },
    res = {
      setHeader() {},
      status(n) {
        this.code = n;
        return this;
      },
      json() {
        return this.code;
      },
    };
  const old = { ...process.env };
  t.after(() => {
    process.env = old;
  });
  process.env.FIREBASE_API_KEY = "mock";
  process.env.FIREBASE_ADMIN_UID = "owner";
  assert.equal(await studio(req, res), 401);
  req.headers.authorization = "Bearer mock";
  let user = { localId: "other" };
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ users: [user] }),
  );
  assert.equal(await studio(req, res), 403);
  user = { localId: "owner", disabled: true };
  assert.equal(await studio(req, res), 403);
  user = { localId: "owner" };
  assert.equal(await studio(req, res), 200);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { createHandler } from "../api/analytics.mjs";

test("analytics is restricted to the Firebase owner with a current admin record", async (t) => {
  const env = {
    FIREBASE_API_KEY: "test",
    FIREBASE_ADMIN_UID: "owner",
    GA4_SERVICE_ACCOUNT_FILE: "example",
  };
  let owner = "owner",
    access = true,
    tokenCalls = 0,
    gaCalls = 0;
  const handler = createHandler(async () => {
    tokenCalls++;
    return "mock-service";
  }, env);
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.startsWith("https://identitytoolkit.googleapis.com/")) {
      assert.deepEqual(JSON.parse(options.body), { idToken: "mock-user" });
      return Response.json({ users: [{ localId: owner }] });
    }
    if (url.startsWith("https://firestore.googleapis.com/")) {
      assert.equal(options.headers.Authorization, "Bearer mock-user");
      assert.ok(url.endsWith("/documents/admins/owner"));
      return new Response(null, { status: access ? 200 : 404 });
    }
    assert.equal(
      url,
      "https://analyticsdata.googleapis.com/v1beta/properties/571472971:batchRunReports",
    );
    assert.equal(options.headers.Authorization, "Bearer mock-service");
    gaCalls++;
    return Response.json({
      reports: JSON.parse(options.body).requests.map(() => ({})),
    });
  });
  async function call(body = {}, authorization = "Bearer mock-user") {
    const req = {
      method: "POST",
      headers: { authorization },
      body: { start: "2026-01-01", end: "2026-01-02", slug: "etqan", ...body },
    };
    const res = {
      setHeader(k, v) {
        assert.match(v, /no-store/);
      },
      status(status) {
        this.code = status;
        return this;
      },
      json(body) {
        return { status: this.code, body };
      },
    };
    return handler(req, res);
  }
  assert.equal((await call({}, "")).status, 401);
  assert.equal((await call({ slug: "unknown" })).status, 400);
  assert.equal((await call({ start: "2026-02-30" })).status, 400);
  owner = "other";
  assert.equal((await call()).status, 403);
  owner = "owner";
  access = false;
  assert.equal((await call()).status, 403);
  assert.equal(tokenCalls, 0);
  access = true;
  const response = await call({ property: "999" });
  assert.equal(response.status, 200);
  assert.equal(response.body.property, "571472971");
  assert.equal(response.body.report.days.length, 2);
  assert.equal(gaCalls, 2);
  assert.doesNotMatch(JSON.stringify(response.body), /mock-|private_key/);
  delete env.GA4_SERVICE_ACCOUNT_FILE;
  assert.equal((await call()).body.code, "config");
  assert.equal(tokenCalls, 1);
});

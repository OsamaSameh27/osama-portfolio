import { test } from "node:test";
import assert from "node:assert/strict";
import { grant } from "../scripts/cloudinary-folder.mjs";
const input = { cloud: "test", admin: "111", target: "222", secret: "mock" };
test("grant only Contributor on the exact root folder, verify and skip duplicates", async () => {
  const assigned = [];
  const api = async (url, opts) => {
    assert.equal(opts.redirect, "error");
    if (url.endsWith("/folders"))
      return Response.json({
        folders: [
          { path: "etqan", external_id: "other" },
          { path: "osama-portfolio", external_id: "abcd" },
        ],
      });
    assert.equal(
      url,
      "https://api.cloudinary.com/v1_1/test/folder_operations/invite/abcd",
    );
    if (opts.method === "POST") assigned.push(JSON.parse(opts.body));
    return Response.json({ assignments: assigned });
  };
  assert.match(await grant(input, api), /verified/);
  assert.match(await grant(input, api), /Already/);
  assert.deepEqual(assigned, [
    {
      principal: { type: "apiKey", id: "222" },
      roles: ["cld::role::folder::contributor"],
      operation: "add",
    },
  ]);
});
test("abort when folder missing or privileged key reused", async () => {
  const api = async (url, opts) => {
    assert.equal(opts.method, "GET");
    return Response.json({
      folders: [{ path: "etqan/osama-portfolio", external_id: "wrong" }],
    });
  };
  await assert.rejects(grant(input, api), /Create osama/);
  await assert.rejects(grant({ ...input, target: "111" }, api), /distinct/);
});
test("401 diagnostics never echo credentials or change any roles", async () => {
  for (const [message, diagnostic] of [
    ["unknown cloud name", "Cloud name"],
    ["Invalid API key", "Admin API key"],
    ["Invalid API secret", "Admin API secret"],
    ["unrecognized reason", "Authentication rejected"],
  ]) {
    const calls = [];
    await assert.rejects(
      grant(
        input,
        async (url, options) => {
          calls.push(options.method);
          return Response.json(
            { error: { message: message + " private-info" } },
            { status: 401 },
          );
        },
        () => {
          throw Error("unexpected confirmation");
        },
      ),
      (e) =>
        e.message.includes(diagnostic) && !e.message.includes("private-info"),
    );
    assert.deepEqual(calls, ["GET"]);
  }
});
test("reject masked input locally and allow cancellation after successful checks", async () => {
  await assert.rejects(
    grant({ ...input, secret: "*****" }, () => assert.fail()),
    /actual Admin/,
  );
  const methods = [];
  const api = async (url, opts) => {
    methods.push(opts.method);
    return Response.json(
      url.endsWith("/folders")
        ? { folders: [{ path: "osama-portfolio", external_id: "abcd" }] }
        : { assignments: [] },
    );
  };
  assert.match(await grant(input, api, async () => false), /Cancelled/);
  assert.deepEqual(methods, ["GET", "GET"]);
});

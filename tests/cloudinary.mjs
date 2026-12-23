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

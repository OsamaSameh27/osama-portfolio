import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
const root = "dist/browser/";
const home = readFileSync(root + "index.html", "utf8");
test("six home sections and four projects", () => {
  for (const id of [
    "home",
    "work",
    "experience",
    "about",
    "services",
    "contact",
  ])
    assert.ok(home.includes('id="' + id + '"'));
  assert.equal(home.match(/class="case"/g).length, 4);
});
for (const [id, n] of Object.entries({
  etqan: 5,
  dawrak: 4,
  "time-lens": 3,
  herfa: 2,
})) {
  test(id + " renders with its own title and gallery", () => {
    const html = readFileSync(root + "projects/" + id + "/index.html", "utf8");
    assert.ok(home.includes("/projects/" + id));
    assert.ok(html.includes("Osama Sameh"));
    assert.ok(html.includes('class="steps"'));
    assert.equal(
      html
        .split('class="steps"')[1]
        .split("</div>")[0]
        .match(/<button/g).length,
      n,
    );
    for (const [, src] of html.matchAll(/src="(\/images\/[^"]+)"/g))
      assert.ok(existsSync(root + src));
  });
}

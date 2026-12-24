import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
const root = "dist/browser/";
const home = readFileSync(root + "index.html", "utf8");
test("six home sections and five projects", () => {
  for (const id of [
    "home",
    "work",
    "experience",
    "about",
    "services",
    "contact",
  ])
    assert.ok(home.includes('id="' + id + '"'));
  const links = [...home.split('id="work"')[1].split('</section>')[0].matchAll(/href="\/projects\/([^"]+)"/g)];
  assert.deepEqual(links.map(m => m[1]), ["etqan", "dawrak", "summariiq", "time-lens", "herfa"]);
});
for (const [id, n] of Object.entries({
  etqan: 12,
  dawrak: 12,
  "time-lens": 6,
  herfa: 8,
  summariiq: 6,
})) {
  test(id + " renders with its own title and gallery", () => {
    const html = readFileSync(root + "projects/" + id + "/index.html", "utf8");
    assert.doesNotMatch(html, /Live mobile|<iframe\b|>Screenshot</);
    if (id === "herfa" || id === "summariiq") {
      assert.match(html, /Team project/);
      assert.doesNotMatch(html.split('<footer')[0], /View live|>GitHub ↗/);
    }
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

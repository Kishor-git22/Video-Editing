const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { evaluate } = require("./review-gate.js");

const finding = (severity, extra = {}) => ({ severity, file: "a.js", line: 1, title: "t", fix: "f", ...extra });
const review = (...findings) => JSON.stringify({ summary: "s", findings });
const checkTag = (tag) => spawnSync("bash", ["check-release-tag.sh", tag], { cwd: __dirname }).status;

for (const tag of ["kickstore/igris/v1.0.0", "pyro/aventador-geisha/v1.2.13", "studio/v1.5.0"]) {
  test(`accepts tag ${tag}`, () => assert.equal(checkTag(tag), 0));
}
for (const tag of ["kickstore/igris/v9", "kickstore/igris/1.0.0", "1.0.0", "v1.0.0", "studio/v1.0", "a/b/v01.0.0", "a/b/v1.0.0-rc1", "A/b/v1.0.0", "a/b/c/v1.0.0", "a/$(id)/v1.0.0", "a/b/v1.0.0;id"]) {
  test(`rejects tag ${JSON.stringify(tag)}`, () => assert.equal(checkTag(tag), 1));
}

test("security review blocks on critical and high findings", () => {
  assert.equal(evaluate("security", review(finding("critical"))).ok, false);
  assert.equal(evaluate("security", review(finding("low"), finding("high"))).ok, false);
});
test("security review passes on medium, low or no findings", () => {
  assert.equal(evaluate("security", review(finding("medium"), finding("low"))).ok, true);
  assert.equal(evaluate("security", review()).ok, true);
});
test("architecture review reports high findings without blocking", () => {
  const result = evaluate("architecture", review(finding("high")));
  assert.equal(result.ok, true);
  assert.match(result.report, /\| high \| a\.js:1 \|/);
});
test("a missing, malformed or unknown-severity result fails closed", () => {
  for (const raw of ["", "null", "{}", "not json", '{"findings":"none"}', '{"findings":[null]}', review(finding("HIGH"))]) {
    for (const kind of ["security", "architecture"]) assert.equal(evaluate(kind, raw).ok, false, `${kind}: ${raw}`);
  }
});
test("an unknown review kind throws", () => assert.throws(() => evaluate("toString", review()), /Unknown review kind/));
test("model text cannot mention people or inject HTML, links, images or table cells", () => {
  const { report } = evaluate("security", review(finding("low", { title: "@owner <img src=x> ![a](https://evil.test/x) | b\n# h" })));
  assert.doesNotMatch(report, /@owner|<img|https:\/\/|[^\\]!\[|\n# h/);
  assert.match(report, /\\\| b # h/);
});

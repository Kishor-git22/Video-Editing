const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { decide } = require("./detect-changes.js");
const { run } = require("./review-threads.js");

// Release tags
const checkTag = (tag) => spawnSync("bash", ["check-release-tag.sh", tag], { cwd: __dirname }).status;
for (const tag of ["kickstore/igris/v1.0.0", "pyro/aventador-geisha/v1.2.13", "studio/v1.5.0"]) {
  test(`accepts tag ${tag}`, () => assert.equal(checkTag(tag), 0));
}
for (const tag of ["kickstore/igris/v9", "kickstore/igris/1.0.0", "1.0.0", "v1.0.0", "studio/v1.0", "a/b/v01.0.0", "a/b/v1.0.0-rc1", "A/b/v1.0.0", "a/b/c/v1.0.0", "a/$(id)/v1.0.0", "a/b/v1.0.0;id"]) {
  test(`rejects tag ${tag}`, () => assert.equal(checkTag(tag), 1));
}

// Change detection
const all = ["short-9x16", "thumbnail"];
const none = { full: false, scripts: false, templates: [] };
const everything = { full: true, scripts: true, templates: all };
for (const [name, files, want] of [
  ["docs and lessons need no template or script check", ["README.md", "docs/a.png", "claude-lessons/x.md", "templates/brief.md"], none],
  ["a video drop with scripts needs only the script checks", ["videos/a/b/film.js", "videos/a/b/index.html"], { ...none, scripts: true }],
  ["a template change checks only that template", ["templates/thumbnail/index.html", "docs/x.md"], { ...none, templates: ["thumbnail"] }],
  ["a PowerShell change needs the script checks", ["scripts/qc.ps1"], { ...none, scripts: true }],
  ["a CI workflow change checks everything", ["docs/x.md", ".github/workflows/ci.yml"], everything],
  ["a CI script change checks everything", [".github/scripts/media-guard.sh"], everything],
  ["an unknown path checks everything", ["new-folder/x.txt"], everything],
  ["an unknown or removed template checks everything", ["templates/gone/index.html"], everything],
  ["an empty list needs nothing", [""], none],
]) {
  test(name, () => assert.deepEqual(decide(files, all), want));
}
test("--full checks everything", () => assert.deepEqual(decide([], all, true), everything));

// Claude's review threads
const context = { repo: "o/r", pr: "7", sha: "a".repeat(40) };
const thread = (id, { login = "claude", type = "Bot", resolved = false } = {}) => ({
  id, isResolved: resolved, path: "a.js", line: 1, comments: { nodes: [{ body: "b", author: { login, __typename: type } }] },
});
function github(...pages) {
  const calls = [];
  const request = async (path, body) => {
    calls.push({ path, body });
    if (!body.query?.startsWith("query")) return { data: {} };
    const page = Number(body.variables.after ?? 0);
    const pageInfo = { hasNextPage: page + 1 < pages.length, endCursor: String(page + 1) };
    return { data: { repository: { pullRequest: { reviewThreads: { pageInfo, nodes: pages[page] } } } } };
  };
  return { request, writes: () => calls.filter((call) => !call.body.query?.startsWith("query")) };
}
const others = [thread("PRRT_human", { login: "owner", type: "User" }), thread("PRRT_fake1", { type: "User" }), thread("PRRT_done1", { resolved: true })];

test("lists only Claude's open threads, across pages", async () => {
  const listed = JSON.parse(await run(["list"], context, github(others, [thread("PRRT_mine1")]).request));
  assert.deepEqual(listed.map((t) => t.id), ["PRRT_mine1"]);
});
test("resolve replies with the commit, then resolves", async () => {
  const api = github([thread("PRRT_mine1")]);
  assert.equal(await run(["resolve", "PRRT_mine1"], context, api.request), "resolved");
  assert.equal(api.writes().length, 2);
  assert.equal(api.writes()[0].body.variables.body, "✅ Fixed in aaaaaaa.");
});
test("still-open replies and leaves the thread open", async () => {
  const api = github([thread("PRRT_mine1")]);
  assert.equal(await run(["still-open", "PRRT_mine1"], context, api.request), "replied");
  assert.equal(api.writes().length, 1);
});
test("approves the reviewed commit only when no Claude thread is open", async () => {
  const clear = github(others);
  assert.equal(await run(["approve"], context, clear.request), "approved");
  assert.deepEqual(clear.writes().map((c) => [c.path, c.body.event, c.body.commit_id]), [["/repos/o/r/pulls/7/reviews", "APPROVE", context.sha]]);
  const blocked = github(others, [thread("PRRT_mine1")]);
  await assert.rejects(run(["approve"], context, blocked.request), /Refused: 1/);
  assert.equal(blocked.writes().length, 0);
});
for (const id of ["PRRT_human", "PRRT_fake1", "PRRT_done1", "PRRT_other", "$TOKEN", ""]) {
  test(`refuses to touch thread "${id}"`, async () => {
    const api = github(others);
    await assert.rejects(run(["resolve", id], context, api.request), /Refused/);
    assert.equal(api.writes().length, 0);
  });
}
test("refuses unknown commands, extra arguments and a bad context", async () => {
  for (const args of [[], ["merge"], ["approve", "x"], ["list", "x"], ["resolve"], ["still-open", "PRRT_mine1", "text"]]) {
    await assert.rejects(run(args, context, github([]).request), /Usage/);
  }
  for (const bad of [{ repo: "o" }, { pr: "7/merge" }, { sha: "main" }]) {
    await assert.rejects(run(["list"], { ...context, ...bad }, github([]).request), /Unexpected/);
  }
});
test("a GitHub error stops an approval", async () => {
  await assert.rejects(run(["approve"], context, async () => ({ errors: [{ message: "denied" }] })), /denied/);
});

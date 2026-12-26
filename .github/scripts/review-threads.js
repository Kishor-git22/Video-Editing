// The only command Claude may run in the "Claude review" workflow: follow up on its own review threads and approve.
// Usage: node review-threads.js list | resolve <thread-id> | still-open <thread-id> | approve
// REPO, PR and SHA come from the workflow. Replies are fixed text, so nothing Claude read can be posted through here.
const THREAD_ID = /^PRRT_[A-Za-z0-9_-]{4,80}$/;

const THREADS = `query($owner: String!, $name: String!, $pr: Int!, $after: String) {
  repository(owner: $owner, name: $name) { pullRequest(number: $pr) { reviewThreads(first: 100, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes { id isResolved path line comments(first: 1) { nodes { body author { login __typename } } } }
  } } }
}`;
const REPLY = `mutation($thread: ID!, $body: String!) {
  addPullRequestReviewThreadReply(input: { pullRequestReviewThreadId: $thread, body: $body }) { comment { id } }
}`;
const RESOLVE = `mutation($thread: ID!) { resolveReviewThread(input: { threadId: $thread }) { thread { isResolved } } }`;

const isClaude = (author) => author?.login === "claude" && author.__typename === "Bot";

function openClaudeThreads(nodes) {
  return nodes
    .filter((node) => !node.isResolved && isClaude(node.comments.nodes[0]?.author))
    .map((node) => ({ id: node.id, path: node.path, line: node.line, finding: node.comments.nodes[0].body }));
}

async function run([command, id, ...rest], { repo, pr, sha }, request) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !/^[1-9]\d*$/.test(pr) || !/^[0-9a-f]{40}$/.test(sha)) throw new Error("Unexpected REPO, PR or SHA");
  const needsId = command === "resolve" || command === "still-open";
  if (!["list", "approve", "resolve", "still-open"].includes(command) || rest.length || needsId !== (id !== undefined)) {
    throw new Error("Usage: review-threads.js list | resolve <thread-id> | still-open <thread-id> | approve");
  }
  if (needsId && !THREAD_ID.test(id)) throw new Error("Refused: not a review thread id");

  const [owner, name] = repo.split("/");
  const graphql = async (query, variables) => {
    const result = await request("/graphql", { query, variables });
    if (result.errors) throw new Error(`GitHub refused the request: ${result.errors[0]?.message}`);
    return result.data;
  };
  const nodes = [];
  for (let after = null, more = true; more; ) {
    const page = (await graphql(THREADS, { owner, name, pr: Number(pr), after })).repository.pullRequest.reviewThreads;
    nodes.push(...page.nodes);
    more = page.pageInfo.hasNextPage;
    after = page.pageInfo.endCursor;
  }
  const open = openClaudeThreads(nodes);

  if (command === "list") return JSON.stringify(open, null, 1);
  if (command === "approve") {
    if (open.length) throw new Error(`Refused: ${open.length} of your threads are still open`);
    const body = "✅ Security and architecture review passed: no open findings.";
    await request(`/repos/${repo}/pulls/${pr}/reviews`, { commit_id: sha, event: "APPROVE", body });
    return "approved";
  }
  if (!open.some((thread) => thread.id === id)) throw new Error("Refused: not one of your open threads on this pull request");
  const fixed = command === "resolve";
  await graphql(REPLY, { thread: id, body: fixed ? `✅ Fixed in ${sha.slice(0, 7)}.` : `⏳ Still open as of ${sha.slice(0, 7)}.` });
  if (fixed) await graphql(RESOLVE, { thread: id });
  return fixed ? "resolved" : "replied";
}

async function githubRequest(path, body) {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) throw new Error("No GitHub token");
  const response = await fetch(`https://api.github.com${path}`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "user-agent": "claude-review" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}`);
  return response.json();
}

if (require.main === module) {
  const { REPO: repo = "", PR: pr = "", SHA: sha = "" } = process.env;
  run(process.argv.slice(2), { repo, pr, sha }, githubRequest).then(console.log, (error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { run };

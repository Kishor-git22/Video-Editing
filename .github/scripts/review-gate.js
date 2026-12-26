// Turns a Claude review (JSON in REVIEW) into a Markdown report, and exits 1 when the review must block the PR.
// Usage: REVIEW=<json> node review-gate.js <security|architecture> <report-file>
const fs = require("node:fs");

const SEVERITIES = ["critical", "high", "medium", "low"];
const BLOCKING = { security: ["critical", "high"], architecture: [] };
const MAX_FINDINGS = 50;

// The text comes from a model that read untrusted code: no mentions, HTML, links, images or table breaks.
function clean(value, max = 600) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .slice(0, max)
    .replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c])
    .replace(/@/g, "@\u200b")
    .replace(/:\/\//g, ":\u200b//")
    .replace(/[\\`|[\]!]/g, "\\$&");
}

function evaluate(kind, raw) {
  if (!Object.hasOwn(BLOCKING, kind)) throw new Error(`Unknown review kind: ${kind}`);
  const heading = `## Claude ${kind} review`;
  let review;
  try {
    review = JSON.parse(raw);
  } catch {
    review = null;
  }
  const valid =
    review && Array.isArray(review.findings) && review.findings.every((f) => f && SEVERITIES.includes(f.severity));
  if (!valid) {
    return { ok: false, report: `${heading}\n\n**Did not finish.** No valid result came back, so this check fails. See the workflow log.\n` };
  }

  const findings = [...review.findings].sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity));
  const blocking = findings.filter((f) => BLOCKING[kind].includes(f.severity));
  const verdict = blocking.length
    ? `**Blocked:** ${blocking.length} critical or high finding(s) to fix.`
    : `**Passed:** ${findings.length} finding(s), none blocking.`;
  const rows = findings
    .slice(0, MAX_FINDINGS)
    .map((f) => `| ${f.severity} | ${clean(f.file, 200)}:${Number(f.line) || "-"} | ${clean(f.title, 200)} | ${clean(f.fix)} |`);
  const table = rows.length ? `\n\n| Severity | Where | Finding | Fix |\n| --- | --- | --- | --- |\n${rows.join("\n")}` : "";
  const more = findings.length > MAX_FINDINGS ? `\n\n${findings.length - MAX_FINDINGS} more not shown.` : "";
  return { ok: blocking.length === 0, report: `${heading}\n\n${verdict}\n\n${clean(review.summary, 1500)}${table}${more}\n` };
}

if (require.main === module) {
  const [kind, file] = process.argv.slice(2);
  const { ok, report } = evaluate(kind, process.env.REVIEW ?? "");
  fs.writeFileSync(file, report);
  console.log(report);
  process.exitCode = ok ? 0 : 1;
}

module.exports = { evaluate };

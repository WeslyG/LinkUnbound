import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { load } from "js-yaml";
import { verifiedRun } from "./verified-pr.mjs";

const repo = "owner/repo";
const merge = { before: "base", parents: ["base", "tip"], tree: "tree", headTree: "tree" };
const run = {
  id: 123, event: "pull_request", path: ".github/workflows/ci.yml",
  head_sha: "tip", head_repository: { full_name: repo }, conclusion: "success",
};
const success = name => ({ name, conclusion: "success" });
const proof = { ...success("what the branch touched"), steps: [success("PR checkout matches the branch tree")] };
const jobs = [proof, ...["test / macos-latest", "test / windows-latest", "tests",
  "coverage", "coverage / the Mac crate"].map(success)];
function verify(change = {}, candidate = run, results = jobs, workflow = "ci") {
  return verifiedRun(workflow, repo, { ...merge, ...change }, path => {
    if (path.includes("/jobs")) return { jobs: results };
    return { workflow_runs: [candidate] };
  });
}

test("only a tested two-parent merge with the identical tree is reusable", () => {
  assert.equal(verify(), 123);
  for (const change of [{ parents: ["base"] }, { before: "older" }, { headTree: "different" }]) {
    assert.equal(verify(change), null);
  }
});

test("unknown results, an unmatched checkout or missing OS coverage require fresh checks", () => {
  for (const change of [{ head_sha: "other" }, { event: "push" }, { head_repository: { full_name: "fork/repo" } },
    { conclusion: "failure" }, { conclusion: null }, { path: ".github/workflows/rules.yml" }]) {
    assert.equal(verify({}, { ...run, ...change }), null);
  }
  assert.equal(verify({}, run, jobs.slice(1)), null);
  assert.equal(verify({}, run, [{ ...proof, steps: [] }, ...jobs.slice(1)]), null);
  for (const result of ["skipped", "cancelled", "failure"]) {
    assert.equal(verify({}, run, jobs.map((job, i) => i === 1 ? { ...job, conclusion: result } : job)), null);
  }
  assert.equal(verify({}, run, jobs.slice(0, -1)), null);
});

test("bundle needs both packaging jobs in its own run", () => {
  const pack = { ...run, path: ".github/workflows/bundle.yml" };
  const builds = [proof, success("the installer builds"), success("the bundle builds")];
  assert.equal(verify({}, pack, builds, "bundle"), 123);
  assert.equal(verify({}, pack, builds.slice(0, -1), "bundle"), null);
  assert.equal(verify({}, run, builds, "bundle"), null);
});

test("a failed audit must stop both PR and main, including when build results are reused", () => {
  const { jobs: { audit } } = load(readFileSync(new URL("../workflows/ci.yml", import.meta.url), "utf8"));
  assert.equal(audit.if, "needs.changes.outputs.deps == 'true'");
  assert.ok(!audit["continue-on-error"]);
  const checks = audit.steps.filter(step => step.with?.command === "check advisories" ||
    step.run?.startsWith("npm audit "));
  assert.equal(checks.length, 3);
  for (const step of checks) {
    assert.ok(!step["continue-on-error"]);
    assert.ok(!step.run?.includes("|| true"));
  }
});

import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const required = {
  ci: ["test / macos-latest", "test / windows-latest", "tests", "coverage", "coverage / the Mac crate"],
  bundle: ["the installer builds", "the bundle builds"],
};

// GitHub drops pull_requests from completed runs after merge. Match the exact head
// and require a successful step proving the PR runner checked out that head's tree.
export function verifiedRun(workflow, repo, merge, api) {
  const [base, head] = merge.parents;
  if (merge.parents.length !== 2 || base !== merge.before || merge.tree !== merge.headTree) return null;
  const path = `actions/workflows/${workflow}.yml/runs?event=pull_request&head_sha=${head}&per_page=1`;
  const [run] = api(path).workflow_runs;
  if (!run || run.conclusion !== "success" || run.event !== "pull_request" ||
      run.head_sha !== head || run.head_repository?.full_name !== repo ||
      run.path !== `.github/workflows/${workflow}.yml` || !Number.isSafeInteger(run.id)) return null;
  const { jobs } = api(`actions/runs/${run.id}/jobs?per_page=100`);
  const passed = jobs.filter(job => job.conclusion === "success");
  const changed = passed.find(job => job.name === "what the branch touched");
  if (!changed?.steps?.some(step => step.name === "PR checkout matches the branch tree" &&
      step.conclusion === "success")) return null;
  return required[workflow].every(name => passed.some(job => job.name === name)) ? run.id : null;
}

function check(workflow) {
  const { GITHUB_EVENT_NAME, GITHUB_REPOSITORY: repo, GITHUB_OUTPUT, GITHUB_STEP_SUMMARY,
    PR_HEAD, BEFORE, GITHUB_REF } = process.env;
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
  const tree = ref => git("rev-parse", "--verify", `${ref}^{tree}`);
  if (GITHUB_EVENT_NAME === "pull_request") {
    if (/^[0-9a-f]{40}$/.test(PR_HEAD) && tree("HEAD") === tree(PR_HEAD)) {
      appendFileSync(GITHUB_OUTPUT, "same_tree=true\n");
    }
    return;
  }
  if (GITHUB_EVENT_NAME !== "push" || GITHUB_REF !== "refs/heads/main") return;
  const parents = git("rev-list", "-1", "--parents", "HEAD").split(" ").slice(1);
  if (parents.length !== 2) return;
  const merge = { parents, before: BEFORE, tree: tree("HEAD"), headTree: tree(parents[1]) };
  const id = verifiedRun(workflow, repo, merge, path =>
    JSON.parse(execFileSync("gh", ["api", `repos/${repo}/${path}`], { encoding: "utf8", timeout: 15000 })));
  if (id) {
    const link = `https://github.com/${repo}/actions/runs/${id}`;
    appendFileSync(GITHUB_STEP_SUMMARY, `Reusing [Windows and macOS checks](${link}) for identical tree \`${merge.tree}\`.\n`);
    appendFileSync(GITHUB_OUTPUT, `verified_run=${id}\n`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    check(process.argv[2]);
  } catch {
    console.log("::notice::Could not verify an identical PR run. Running all checks.");
  }
}

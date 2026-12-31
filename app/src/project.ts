import repository from "../repository.txt?raw";

// The native welcome command opens the same address the button shows.
export const REPO = repository.trim();
export const REPO_LABEL = REPO.replace(/^https:\/\//, "");

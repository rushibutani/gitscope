import type { ApiError, GitHubAnalytics } from "./github";

/** What the page shows for the profile selected in the URL. */
export type ProfileView =
  | { status: "empty"; user: "" }
  | { status: "loading"; user: string }
  | { status: "success"; user: string; analytics: GitHubAnalytics }
  | { status: "error"; user: string; error: ApiError };

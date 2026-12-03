"use server";

import { getAnalysis, type AnalysisResult } from "../../lib/analysis";

export async function fetchGitHubAnalytics(
  username: string
): Promise<AnalysisResult> {
  // Server Action arguments are untrusted; getAnalysis validates them.
  return getAnalysis(username);
}

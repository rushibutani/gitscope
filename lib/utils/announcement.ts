import type { ProfileView } from "../../types/view";

/**
 * What a screen reader is told when the results change. Errors say nothing
 * here: the error panel is an alert of its own.
 */
export function resultAnnouncement(view: ProfileView) {
  if (view.status === "loading") return `Analyzing @${view.user}…`;
  if (view.status === "success") {
    const { name, username } = view.analytics.profile;
    return `Results loaded for ${name} (@${username}).`;
  }
  return "";
}

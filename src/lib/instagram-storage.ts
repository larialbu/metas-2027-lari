import type { InstagramDashboardState } from "@/types/instagram-dashboard";
import { scheduleTabSync } from "./sheets-client-sync";

export const INSTAGRAM_DASHBOARD_STORAGE_KEY = "metas2027:instagram-dashboard:v1";

export function createDefaultInstagramState(): InstagramDashboardState {
  return {
    handle: "@lari.devcode",
    followers: 0,
    reach30d: 0,
    impressions30d: 0,
    profileVisits30d: 0,
    posts: [],
  };
}

export function loadInstagramState(): InstagramDashboardState {
  if (typeof window === "undefined") return createDefaultInstagramState();
  try {
    const raw = window.localStorage.getItem(INSTAGRAM_DASHBOARD_STORAGE_KEY);
    if (!raw) return createDefaultInstagramState();
    const parsed = JSON.parse(raw) as Partial<InstagramDashboardState>;
    const defaults = createDefaultInstagramState();
    return {
      handle: typeof parsed.handle === "string" ? parsed.handle : defaults.handle,
      followers: typeof parsed.followers === "number" ? parsed.followers : 0,
      reach30d: typeof parsed.reach30d === "number" ? parsed.reach30d : 0,
      impressions30d: typeof parsed.impressions30d === "number" ? parsed.impressions30d : 0,
      profileVisits30d:
        typeof parsed.profileVisits30d === "number" ? parsed.profileVisits30d : 0,
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
    };
  } catch {
    return createDefaultInstagramState();
  }
}

export function saveInstagramState(state: InstagramDashboardState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(INSTAGRAM_DASHBOARD_STORAGE_KEY, JSON.stringify(state));
    scheduleTabSync("Instagram_Painel", state);
  } catch {
    // Ignore storage errors
  }
}

/** Computes engagement rate percentage for a post based on reach. */
export function computePostEngagementRate(post: {
  reach: number;
  likes: number;
  comments: number;
  saves: number;
  shares: number;
}): number {
  if (!post.reach || post.reach <= 0) return 0;
  const interactions = post.likes + post.comments + post.saves + post.shares;
  return Number(((interactions / post.reach) * 100).toFixed(2));
}

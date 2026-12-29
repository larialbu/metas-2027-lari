export type InstagramPostFormat = "Reels" | "Carrossel" | "Post" | "Stories";

export interface InstagramPostMetric {
  id: string;
  title: string;
  format: InstagramPostFormat;
  date: string;
  reach: number;
  likes: number;
  comments: number;
  saves: number;
  shares: number;
}

export interface InstagramDashboardState {
  handle: string;
  followers: number;
  reach30d: number;
  impressions30d: number;
  profileVisits30d: number;
  posts: InstagramPostMetric[];
}

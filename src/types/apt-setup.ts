export type AptSetupCategory = "apt" | "setup";

export type WishlistPriority = "alta" | "media" | "baixa";

export interface WishlistItem {
  id: string;
  category: AptSetupCategory;
  name: string;
  price?: number | null;
  priority: WishlistPriority;
  url: string;
  notes: string;
  purchased: boolean;
  updatedAt: string;
}

export type WishlistInput = Omit<WishlistItem, "id" | "updatedAt">;

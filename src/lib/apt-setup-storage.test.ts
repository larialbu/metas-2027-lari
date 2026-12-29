import { beforeEach, describe, expect, it } from "vitest";
import {
  deleteWishlistItem,
  loadWishlistItems,
  upsertWishlistItem,
} from "./apt-setup-storage";

describe("apt-setup-storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("adiciona, marca como comprado e remove itens de Apt e Setup", () => {
    let items = upsertWishlistItem([], {
      category: "setup",
      name: "Monitor Ultrawide",
      price: 2200,
      priority: "alta",
      url: "https://example.com/monitor",
      notes: "USB-C",
      purchased: false,
    });

    items = upsertWishlistItem(items, {
      category: "apt",
      name: "Airfryer",
      price: 450,
      priority: "media",
      url: "",
      notes: "",
      purchased: true,
    });

    expect(loadWishlistItems()).toHaveLength(2);
    expect(loadWishlistItems().filter((i) => i.category === "setup")).toHaveLength(1);
    expect(loadWishlistItems().filter((i) => i.category === "apt")).toHaveLength(1);

    items = deleteWishlistItem(items, items[0].id);
    expect(items).toHaveLength(1);
    expect(loadWishlistItems()).toHaveLength(1);
  });
});

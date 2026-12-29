export type ContentIdeaCategory = "video" | "post" | "dica_video";

export type ContentIdeaStatus = "ideia" | "roteirizando" | "pronto" | "postado";

export interface ContentIdeaItem {
  id: string;
  title: string;
  category: ContentIdeaCategory;
  url: string;
  status: ContentIdeaStatus;
  notes: string;
  updatedAt: string;
}

export type ContentIdeaInput = Omit<ContentIdeaItem, "id" | "updatedAt">;

export type CollectionType = "link" | "text" | "image";

export type CollectionItem = {
  id: string;
  title: string;
  summary: string;
  type: CollectionType;
  platform: string;
  tags: string[];
  createdAt: string;
};

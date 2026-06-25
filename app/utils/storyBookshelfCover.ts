import storyCover3 from "~/assets/fengmain/screen3.png";

const STORY_BOOKSHELF_COVER_POOL = [
  storyCover3,
];

const resolveExistingCover = (record: Record<string, unknown>) => {
  const candidateKeys = ["coverUrl", "cover", "cover_url"];
  for (const key of candidateKeys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return "";
};

const getStableCoverIndex = (seed: string) => {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return hash % STORY_BOOKSHELF_COVER_POOL.length;
};

export const resolveStoryBookshelfCover = (
  record: Record<string, unknown>,
  index: number,
  title: string,
) => {
  const existingCover = resolveExistingCover(record);
  if (existingCover) {
    return existingCover;
  }

  const seed = String(
    record.bookId ??
      record.id ??
      record.storyId ??
      record.title ??
      title ??
      index,
  ).trim();

  return STORY_BOOKSHELF_COVER_POOL[getStableCoverIndex(seed || String(index))];
};

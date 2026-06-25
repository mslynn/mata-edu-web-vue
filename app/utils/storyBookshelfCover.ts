import storyCover1 from "~/assets/fengmain/screen1.png";
import storyCover3 from "~/assets/fengmain/screen3.png";
import storyCover11 from "~/assets/fengmain/screen11.png";
import storyCover14 from "~/assets/fengmain/screen14.png";
import storyCover15 from "~/assets/fengmain/screen15.png";
import storyCover17 from "~/assets/fengmain/screen17.png";
import storyCover18 from "~/assets/fengmain/screen18.png";

const STORY_BOOKSHELF_COVER_POOL = [
  storyCover1,
  storyCover3,
  storyCover11,
  storyCover14,
  storyCover15,
  storyCover17,
  storyCover18,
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

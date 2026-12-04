// Discover (Partners and Opportunities): rules shared by both tabs.
// Kept free of React, CSS and runtime imports so `node --test` can load it.
import type { MediaItem } from "./data";

export type DiscoverView = "feed" | "compact";

/** A whole number or an empty string ("no bound"). */
const wholeNumber = (value: string) =>
  value === "" || (/^\d+$/.test(value.trim()) && Number.isSafeInteger(+value));

/** A range is valid when each bound is empty or a whole number, and min ≤ max. */
export function isValidRange(min: string, max: string) {
  if (!wholeNumber(min) || !wholeNumber(max)) return false;
  return min === "" || max === "" || Number(min) <= Number(max);
}

/** Whole cards that fit a column of the given height. */
export function cardsThatFit(available: number, cardHeight: number, gap: number) {
  if (available <= 0 || cardHeight <= 0) return 0;
  return Math.max(0, Math.floor((available + gap) / (cardHeight + gap)));
}

/** Most recently saved first; unknown ids are skipped. */
export function recentlySaved<T extends { id: string }>(
  saved: readonly string[],
  list: readonly T[],
) {
  return [...saved]
    .reverse()
    .map((id) => list.find((item) => item.id === id))
    .filter((item): item is T => Boolean(item));
}

export function toggleValue(values: readonly string[], value: string) {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

/** The still image that represents a media list (first image, else a poster). */
export function mediaThumbnail(media: readonly MediaItem[]) {
  const image = media.find((item) => item.type === "image");
  return image?.src ?? media.find((item) => item.poster)?.poster;
}

/** Stable cover tone (0–5) for cards without a thumbnail. */
export function coverToneFor(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % 6;
}

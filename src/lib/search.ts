import type { IndexedExercise } from "./catalog";
import { BOXES } from "./plans";

const flat = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Every typed word must appear in the name, the muscle or the equipment. Name matches rank first. */
export function searchExercises(index: IndexedExercise[], query: string, limit = 30): IndexedExercise[] {
  const needle = flat(query);
  if (!needle) return [];
  const terms = needle.split(" ");
  const joined = needle.replaceAll(" ", "");
  const hits: Array<{ e: IndexedExercise; rank: number }> = [];

  for (const e of index) {
    const name = flat(e.name);
    const hay = `${name} ${e.box ? flat(BOXES[e.box]) : ""} ${e.equipment}`;
    // "pushup" and "push up" should both find "Push-Ups".
    const squashed = name.replaceAll(" ", "").includes(joined);
    if (!squashed && !terms.every((t) => hay.includes(t))) continue;
    const inName = squashed || terms.every((t) => name.includes(t));
    const rank = (inName ? 0 : 4) + (e.popular ? 0 : 2) + (name.startsWith(needle) ? 0 : 1);
    hits.push({ e, rank });
  }

  return hits.sort((a, b) => a.rank - b.rank).slice(0, limit).map((h) => h.e);
}

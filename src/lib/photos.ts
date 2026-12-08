/**
 * Mood photos for plans, days and muscles. All from Unsplash under the free Unsplash License
 * (no Unsplash+ images), hotlinked from images.unsplash.com as Unsplash asks.
 * Some muscles have no close match (calves, traps, rear delts): they use the nearest scene.
 */
import type { BoxKey } from "./plans";

const PHOTOS = {
  bench: "1690731033723-ad718c6e585a",
  pullup: "1604233098531-90b71b1b17a6",
  row: "1790094180967-3262f3149a78",
  squat: "1758875568582-ec8a4229c2b0",
  rack: "1784798228092-659924b1a15b",
  deadlift: "1556817411-31ae72fa3ea0",
  deadliftDark: "1605296867724-fa87a8ef53fd",
  dumbbellsDark: "1770493895453-4f758c40d11d",
  dumbbellTowel: "1779433747549-89aa8d3fe33f",
  kettlebellSwing: "1758875570600-8daf8d2f05f3",
  abs: "1601986313624-28c11ac26334",
  backStretch: "1682048693880-927d9153ac20",
  gymDark: "1778828494354-9b717d36dc99",
  dumbbellCurl: "1704223523321-7b0b44a1a0b9",
  barHang: "1597347316205-36f6c451902a",
  legPress: "1744551612249-655d096b9f95",
  cable: "1790094181072-721c079061ef",
  backPose: "1603287681836-b174ce5074c2",
  shoulders: "1581009146145-b5ef050c2e1e",
  band: "1581009137042-c552e485697a"
} as const;

type PhotoName = keyof typeof PHOTOS;

export const PLAN_PHOTO: Record<string, PhotoName> = {
  "push-pull-legs": "rack",
  "upper-lower": "pullup",
  "full-body": "deadlift",
  "bro-split": "dumbbellCurl",
  "arnold-split": "backPose",
  "ppl-upper-lower": "gymDark"
};

export const DAY_PHOTO: Record<string, PhotoName> = {
  push: "bench",
  pull: "barHang",
  legs: "squat",
  upper: "dumbbellCurl",
  lower: "legPress",
  full: "deadlift",
  chest: "bench",
  back: "backPose",
  shoulders: "shoulders",
  arms: "dumbbellCurl",
  "chest-back": "row",
  "shoulders-arms": "shoulders"
};

export const BOX_PHOTO: Record<BoxKey, PhotoName> = {
  chest: "bench",
  shoulders: "shoulders",
  triceps: "cable",
  lats: "barHang",
  "upper-back": "row",
  "rear-delts": "band",
  traps: "deadliftDark",
  biceps: "dumbbellCurl",
  forearms: "dumbbellTowel",
  quads: "squat",
  hamstrings: "deadlift",
  glutes: "kettlebellSwing",
  calves: "legPress",
  abs: "abs",
  "lower-back": "backStretch"
};

/** A cropped, compressed Unsplash URL. `w` is the CSS width it is shown at; 2x is requested. */
export function photoUrl(name: PhotoName | undefined, w: number, h: number) {
  const id = PHOTOS[name ?? "dumbbellsDark"];
  return `https://images.unsplash.com/photo-${id}?w=${w * 2}&h=${h * 2}&fit=crop&crop=entropy&auto=format&q=60`;
}

/**
 * Every exercise, tagged with the muscle box it belongs to. Server only: client components get
 * the compact `exerciseIndex`, and fetch the written steps one exercise at a time.
 *
 *   built-ins  <- @fitsplit/core workouts.json (hand-picked, hand-mapped to a box below)
 *   library    <- src/data/exercises/exercises.json (box follows the dataset's target muscle)
 */
import workoutsData from "@fitsplit/core/workouts.json";
import { getExerciseById, getExercises } from "@/data/exercises";
import { findExerciseThumbnail } from "./exercise-thumbnails";
import type { BoxKey } from "./plans";

export type Equipment = "barbell" | "dumbbell" | "cable" | "machine" | "bodyweight" | "other";

export type IndexedExercise = {
  id: string;
  name: string;
  /** null: cardio, neck and other work that fits no plan box. Still searchable. */
  box: BoxKey | null;
  equipment: Equipment;
  /** Shown before "Show more". */
  popular?: true;
  image?: string;
};

export type ExerciseDetail = { description: string; steps: string[]; videoUrl: string };

type BuiltIn = { id: string; name: string; equipment: string; muscle_target_description?: string; video_url?: string };

const builtIns = Object.values((workoutsData as unknown as { exercise_catalog: Record<string, BuiltIn[]> }).exercise_catalog).flat();

const BUILT_IN_BOXES: Record<BoxKey, string> = {
  chest: "ch_01 ch_02 ch_03 ch_04 ch_05 ch_06 ch_07 ch_08 ch_09 ch_10",
  lats: "bk_01 bk_03 bk_07 bk_08",
  "upper-back": "bk_02 bk_04 bk_05 bk_06 bk_09 bk_10",
  quads: "lg_01 lg_03 lg_04 lg_06 lg_07 lg_10 lg_11 lg_12",
  hamstrings: "lg_02 lg_08",
  calves: "lg_05 lg_09",
  shoulders: "sh_01 sh_02 sh_04 sh_05 sh_06 sh_08 sh_10",
  "rear-delts": "sh_03 sh_09",
  traps: "sh_07",
  biceps: "bi_01 bi_02 bi_03 bi_04 bi_05 bi_06 bi_07 bi_08 bi_09 bi_10",
  triceps: "tr_01 tr_02 tr_03 tr_04 tr_05 tr_06 tr_07 tr_08 tr_09 tr_10",
  abs: "co_01",
  "lower-back": "co_02",
  forearms: "fa_01 fa_02",
  glutes: ""
};

const boxByBuiltInId = new Map(
  Object.entries(BUILT_IN_BOXES).flatMap(([box, ids]) => ids.split(" ").filter(Boolean).map((id) => [id, box as BoxKey] as const))
);

/** Common library moves for the boxes where the built-ins are thin. */
const POPULAR_LIBRARY_IDS = new Set([
  "3013", "1409", "0085", "0032", // glute bridge, hip thrust, romanian deadlift, deadlift
  "0274", "0276", "0687", "0472", // crunch, dead bug, russian twist, hanging leg raise
  "0489" // hyperextension
]);

const BOX_BY_TARGET: Record<string, BoxKey> = {
  pectorals: "chest",
  delts: "shoulders",
  triceps: "triceps",
  lats: "lats",
  "upper back": "upper-back",
  traps: "traps",
  biceps: "biceps",
  forearms: "forearms",
  quads: "quads",
  hamstrings: "hamstrings",
  glutes: "glutes",
  calves: "calves",
  abs: "abs",
  obliques: "abs",
  spine: "lower-back"
};

const REAR_DELT = /rear|reverse (fly|flye)|face pull/;

function equipmentOf(raw: string): Equipment {
  const e = raw.toLowerCase();
  if (/barbell|trap bar|ez_bar/.test(e)) return "barbell";
  if (e.includes("dumbbell")) return "dumbbell";
  if (e.includes("cable")) return "cable";
  if (/machine|sled/.test(e)) return "machine";
  if (/body ?weight/.test(e)) return "bodyweight";
  return "other";
}

/** Ignores case, punctuation, plurals and word order, so the library never repeats a built-in. */
const nameKey = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ").map((t) => t.replace(/s$/, "")).sort().join(" ");

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function entry(id: string, name: string, box: BoxKey | null, equipment: string, popular: boolean): IndexedExercise {
  const image = findExerciseThumbnail(name);
  return {
    id,
    name,
    box,
    equipment: equipmentOf(equipment),
    ...(popular ? { popular: true as const } : {}),
    ...(image ? { image } : {})
  };
}

const words = (name: string) => name.split(/\s+/).length;

export const exerciseIndex: IndexedExercise[] = (() => {
  const curated = builtIns.map((e) => entry(e.id, e.name, boxByBuiltInId.get(e.id) ?? null, e.equipment, true));
  const seen = new Set(curated.map((e) => nameKey(e.name)));
  const library = getExercises().flatMap((e) => {
    const name = capitalise(e.name);
    const key = nameKey(name);
    if (seen.has(key)) return [];
    seen.add(key);
    let box = BOX_BY_TARGET[e.target] ?? null;
    if (box === "shoulders" && REAR_DELT.test(e.name)) box = "rear-delts";
    return [entry(`lib-${e.id}`, name, box, e.equipment, POPULAR_LIBRARY_IDS.has(e.id))];
  });
  // Popular first; then shorter names, which are the plain versions of a movement.
  library.sort((a, b) => Number(b.popular ?? false) - Number(a.popular ?? false) || words(a.name) - words(b.name) || a.name.localeCompare(b.name));
  return [...curated, ...library];
})();

const builtInById = new Map(builtIns.map((e) => [e.id, e]));

export function getExerciseDetail(id: string): ExerciseDetail | undefined {
  const own = builtInById.get(id);
  if (own) {
    return { description: own.muscle_target_description ?? "", steps: [], videoUrl: own.video_url ?? "" };
  }
  const record = id.startsWith("lib-") ? getExerciseById(id.slice(4)) : undefined;
  if (!record) return undefined;
  return {
    description: `Works the ${[record.target, ...record.secondaryMuscles].join(", ")}.`,
    steps: record.instructions,
    videoUrl: ""
  };
}

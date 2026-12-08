import raw from "./exercises.json";

/** Record as imported from the MIT-licensed ExerciseDB-derived dataset. */
export type LibraryExercise = {
  id: string;
  name: string;
  bodyPart: string;
  equipment: string;
  target: string;
  secondaryMuscles: string[];
  category: string;
  instructions: string[];
};

const exercises = raw as LibraryExercise[];
const byId = new Map(exercises.map((e) => [e.id, e]));

export function getExercises(): readonly LibraryExercise[] {
  return exercises;
}

export function getExerciseById(id: string): LibraryExercise | undefined {
  return byId.get(id);
}

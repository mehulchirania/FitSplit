import { describe, expect, it } from "vitest";
import { exerciseIndex, getExerciseDetail } from "./catalog";
import { BOXES, PLANS } from "./plans";
import { searchExercises } from "./search";

describe("exercise index", () => {
  it("has unique ids", () => {
    expect(new Set(exerciseIndex.map((e) => e.id)).size).toBe(exerciseIndex.length);
  });

  it("puts every built-in exercise in a muscle box", () => {
    expect(exerciseIndex.filter((e) => !e.id.startsWith("lib-") && !e.box).map((e) => e.name)).toEqual([]);
  });

  it("has exercises in every box of every plan day", () => {
    for (const box of Object.keys(BOXES)) {
      expect(exerciseIndex.some((e) => e.box === box), box).toBe(true);
    }
    for (const plan of PLANS) {
      expect(new Set(plan.days.map((d) => d.id)).size).toBe(plan.days.length);
    }
  });

  it("returns instructions for built-in and library ids only", () => {
    expect(getExerciseDetail("ch_01")?.description).toBeTruthy();
    expect(getExerciseDetail("lib-0001")?.steps.length).toBeGreaterThan(0);
    expect(getExerciseDetail("nope")).toBeUndefined();
  });
});

describe("search", () => {
  it("finds a movement however it is spelled, popular first", () => {
    expect(searchExercises(exerciseIndex, "pushup")[0].name).toBe("Push-Ups");
    expect(searchExercises(exerciseIndex, "bench press barbell")[0].name).toBe("Barbell Bench Press");
  });

  it("returns nothing for an empty or unknown query", () => {
    expect(searchExercises(exerciseIndex, "  ")).toEqual([]);
    expect(searchExercises(exerciseIndex, "zzzz")).toEqual([]);
  });
});

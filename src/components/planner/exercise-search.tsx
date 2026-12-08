"use client";

import { useDeferredValue, useState } from "react";
import { SearchIcon } from "@/components/app/icons";
import type { IndexedExercise } from "@/lib/catalog";
import { searchExercises } from "@/lib/search";
import { exerciseMeta } from "./exercise-sheet";

export function ExerciseSearch({
  index,
  onOpen,
  picked,
  onToggle,
  addLabel
}: {
  index: IndexedExercise[];
  onOpen: (exercise: IndexedExercise) => void;
  /** With onToggle, each result can be added to the current day without opening it. */
  picked?: ReadonlySet<string>;
  onToggle?: (id: string) => void;
  addLabel?: string;
}) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const results = searchExercises(index, deferred);

  return (
    <div className="search" role="search">
      <label className="search__field">
        <SearchIcon size={20} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQuery("");
            if (e.key === "Enter" && results[0]) onOpen(results[0]);
          }}
          placeholder="Search any exercise"
          aria-label="Search any exercise"
          enterKeyHint="search"
          autoComplete="off"
        />
      </label>

      {deferred.trim() && (
        <div className="search__results">
          {results.length === 0 ? (
            <p className="search__empty">Nothing matches &ldquo;{deferred.trim()}&rdquo;. Try a muscle or a movement, like &ldquo;row&rdquo;.</p>
          ) : (
            <ul>
              {results.map((e) => (
                <li key={e.id} className="search__row">
                  <button type="button" className="search__open" onClick={() => onOpen(e)}>
                    <span className="item__name">{e.name}</span>
                    <span className="item__sub">{exerciseMeta(e)}</span>
                  </button>
                  {onToggle && (
                    <button
                      type="button"
                      className="btn btn--small"
                      aria-pressed={picked?.has(e.id)}
                      aria-label={`${picked?.has(e.id) ? "Remove" : "Add"} ${e.name} (${addLabel})`}
                      onClick={() => onToggle(e.id)}
                    >
                      {picked?.has(e.id) ? "Added" : "Add"}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

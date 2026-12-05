import { describe, expect, it } from "vitest";

import type { Movie } from "@/lib/moods";
import { chooseMatch, officialArabicTitle } from "@/lib/tmdb.server";
import { addMovie, parseWatchlist, removeMovie } from "@/lib/watchlist";

const movie = (id: number): Movie => ({
  id,
  titleAr: "فيلم",
  titleEn: "Film",
  year: 2001,
  rating: 7.5,
  synopsis: "",
  reason: "",
  moods: ["calm"],
  poster: null,
});

describe("watchlist", () => {
  it("adds a movie once, however many times it is added", () => {
    const list = addMovie(addMovie([], movie(1)), movie(1));
    expect(list.map((m) => m.id)).toEqual([1]);
  });

  it("removes only the chosen movie", () => {
    const list = removeMovie([movie(1), movie(2)], 1);
    expect(list.map((m) => m.id)).toEqual([2]);
  });

  it("survives a round trip through storage and ignores broken data", () => {
    expect(parseWatchlist(JSON.stringify([movie(3)]))).toEqual([movie(3)]);
    expect(parseWatchlist("not json")).toEqual([]);
    expect(parseWatchlist(JSON.stringify([{ id: "x" }, null]))).toEqual([]);
  });
});

describe("TMDB matching", () => {
  it("drops a film when no result is from around its year", () => {
    expect(chooseMatch([{ id: 1, release_date: "1980-05-01" }], 2001)).toBeNull();
    expect(chooseMatch([], 2001)).toBeNull();
  });

  it("accepts a result released within a year", () => {
    const results = [
      { id: 1, release_date: "1980-05-01" },
      { id: 2, release_date: "2002-01-10" },
    ];
    expect(chooseMatch(results, 2001)?.id).toBe(2);
  });
});

describe("official Arabic title", () => {
  it("uses TMDB's Arabic title when it has one", () => {
    expect(officialArabicTitle(" العرّاب ")).toBe("العرّاب");
  });

  it("is missing when TMDB falls back to a non-Arabic title", () => {
    expect(officialArabicTitle("The Godfather")).toBeNull();
    expect(officialArabicTitle(undefined)).toBeNull();
  });
});

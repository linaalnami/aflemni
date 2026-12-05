// The "قائمة المشاهدة" list, kept in this browser's localStorage.
import { useSyncExternalStore } from "react";
import type { Movie } from "./moods";

const KEY = "aflemni.watchlist";
const EMPTY: Movie[] = [];

export function addMovie(list: Movie[], movie: Movie): Movie[] {
  return list.some((m) => m.id === movie.id) ? list : [movie, ...list];
}

export function removeMovie(list: Movie[], id: number): Movie[] {
  return list.filter((m) => m.id !== id);
}

/** Reads a stored list, ignoring anything that is not a saved movie. */
export function parseWatchlist(raw: string | null): Movie[] {
  if (!raw) return EMPTY;
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return EMPTY;
    return value.filter(
      (m): m is Movie =>
        m != null &&
        typeof m === "object" &&
        typeof (m as Movie).id === "number" &&
        typeof (m as Movie).titleAr === "string" &&
        Array.isArray((m as Movie).moods),
    );
  } catch {
    return EMPTY;
  }
}

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedList: Movie[] = EMPTY;

function read(): Movie[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedList = parseWatchlist(raw);
  }
  return cachedList;
}

function write(list: Movie[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Storage is full or blocked: the list simply does not change.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

export function useWatchlist() {
  const movies = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    movies,
    has: (id: number) => movies.some((m) => m.id === id),
    add: (movie: Movie) => write(addMovie(read(), movie)),
    remove: (id: number) => write(removeMovie(read(), id)),
  };
}

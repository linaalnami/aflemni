// Looks a film up on TMDB for its poster, year, rating and Arabic synopsis.

export type TmdbResult = {
  id: number;
  release_date?: string;
  vote_average?: number;
  vote_count?: number;
  overview?: string;
  poster_path?: string | null;
};

export type TmdbMovie = {
  id: number;
  year: number;
  rating: number | null;
  overview: string;
  poster: string | null;
};

const releaseYear = (r: TmdbResult) => Number((r.release_date ?? "").slice(0, 4));

/** First search result released within a year of the expected year, or null. */
export function chooseMatch(results: TmdbResult[], year: number): TmdbResult | null {
  return results.find((r) => Math.abs(releaseYear(r) - year) <= 1) ?? null;
}

export function toTmdbMovie(r: TmdbResult, fallbackYear: number): TmdbMovie {
  const year = releaseYear(r);
  return {
    id: r.id,
    year: year > 0 ? year : fallbackYear,
    rating:
      r.vote_count && r.vote_average != null ? Math.round(r.vote_average * 10) / 10 : null,
    overview: (r.overview ?? "").trim(),
    poster: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : null,
  };
}

async function search(key: string, params: Record<string, string>): Promise<TmdbResult[]> {
  const url = new URL("https://api.themoviedb.org/3/search/movie");
  // TMDB issues two kinds of key: a short API key (query param) and a long read token (bearer).
  const bearer = key.startsWith("eyJ");
  url.search = new URLSearchParams({
    ...params,
    language: "ar",
    include_adult: "false",
    ...(bearer ? {} : { api_key: key }),
  }).toString();
  const res = await fetch(url, {
    headers: { accept: "application/json", ...(bearer ? { authorization: `Bearer ${key}` } : {}) },
  });
  if (!res.ok) throw new Error(`TMDB search failed with status ${res.status}`);
  const json = (await res.json()) as { results?: TmdbResult[] };
  return json.results ?? [];
}

/** The film on TMDB, or null when TMDB does not have it. Throws when TMDB itself fails. */
export async function findOnTmdb(
  key: string,
  titleEn: string,
  year: number,
): Promise<TmdbMovie | null> {
  const exact = await search(key, { query: titleEn, primary_release_year: String(year) });
  const match = exact[0] ?? chooseMatch(await search(key, { query: titleEn }), year);
  return match ? toTmdbMovie(match, year) : null;
}

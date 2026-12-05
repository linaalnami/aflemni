// Looks a film up on TMDB for its poster, year, rating and official Arabic title.

export type TmdbResult = {
  id: number;
  release_date?: string;
  vote_average?: number;
  vote_count?: number;
  poster_path?: string | null;
};

export type TmdbMovie = {
  id: number;
  year: number;
  rating: number | null;
  poster: string | null;
  /** TMDB's official Arabic title; null when TMDB has none. */
  titleAr: string | null;
};

const releaseYear = (r: TmdbResult) => Number((r.release_date ?? "").slice(0, 4));

/** First search result released within a year of the expected year, or null. */
export function chooseMatch(results: TmdbResult[], year: number): TmdbResult | null {
  return results.find((r) => Math.abs(releaseYear(r) - year) <= 1) ?? null;
}

/** A title TMDB returned for language=ar, or null when it fell back to a non-Arabic title. */
export function officialArabicTitle(title: string | undefined): string | null {
  // Some TMDB titles carry invisible direction marks; drop them.
  const trimmed = (title ?? "").replace(/[\u200E\u200F]/g, "").trim();
  return /[\u0600-\u06FF]/.test(trimmed) ? trimmed : null;
}

export function toTmdbMovie(r: TmdbResult, fallbackYear: number): Omit<TmdbMovie, "titleAr"> {
  const year = releaseYear(r);
  return {
    id: r.id,
    year: year > 0 ? year : fallbackYear,
    rating:
      r.vote_count && r.vote_average != null ? Math.round(r.vote_average * 10) / 10 : null,
    poster: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : null,
  };
}

async function get(key: string, path: string, params: Record<string, string>): Promise<unknown> {
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  // TMDB issues two kinds of key: a short API key (query param) and a long read token (bearer).
  const bearer = key.startsWith("eyJ");
  url.search = new URLSearchParams({
    ...params,
    ...(bearer ? {} : { api_key: key }),
  }).toString();
  const res = await fetch(url, {
    headers: { accept: "application/json", ...(bearer ? { authorization: `Bearer ${key}` } : {}) },
  });
  if (!res.ok) throw new Error(`TMDB ${path} failed with status ${res.status}`);
  return res.json();
}

async function search(key: string, params: Record<string, string>): Promise<TmdbResult[]> {
  // en-US so poster_path is the original English poster, not a localized (Arabic) one.
  const json = (await get(key, "/search/movie", {
    ...params,
    language: "en-US",
    include_adult: "false",
  })) as { results?: TmdbResult[] };
  return json.results ?? [];
}

/** The film's Arabic title on TMDB; null when there is none or the lookup fails. */
async function arabicTitle(key: string, id: number): Promise<string | null> {
  try {
    const json = (await get(key, `/movie/${id}`, { language: "ar" })) as { title?: string };
    return officialArabicTitle(json.title);
  } catch (error) {
    console.error("TMDB Arabic title lookup failed", error);
    return null;
  }
}

/** The film on TMDB, or null when TMDB does not have it. Throws when TMDB itself fails. */
export async function findOnTmdb(
  key: string,
  titleEn: string,
  year: number,
): Promise<TmdbMovie | null> {
  const exact = await search(key, { query: titleEn, primary_release_year: String(year) });
  const match = exact[0] ?? chooseMatch(await search(key, { query: titleEn }), year);
  if (!match) return null;
  return { ...toTmdbMovie(match, year), titleAr: await arabicTitle(key, match.id) };
}

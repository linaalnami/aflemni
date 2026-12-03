// Moods, their colours and the example tiles on the home screen. Safe for the browser.
export const MOOD_IDS = ["light", "romantic", "mysterious", "calm"] as const;
export type MoodId = (typeof MOOD_IDS)[number];

export const MOODS: Record<MoodId, { ar: string; en: string; color: string }> = {
  light: { ar: "خفيف ويضحّك", en: "Light", color: "var(--mood-peach)" },
  romantic: { ar: "رومانسي", en: "Romantic", color: "var(--mood-coral)" },
  mysterious: { ar: "غامض", en: "Mystery", color: "var(--mood-lavender)" },
  calm: { ar: "هادي وعميق", en: "Calm", color: "var(--mood-gray)" },
};

// Each example tile sits on a well-known film's poster. The poster paths were looked up on
// TMDB once and are stored here, so the home screen never searches TMDB.
const tmdbPoster = (path: string) => `https://image.tmdb.org/t/p/w500${path}`;

export const EXAMPLE_MOODS: { mood: MoodId; text: string; film: string; poster: string }[] = [
  {
    mood: "light",
    text: "أبي شي خفيف يضحّكني وينسّيني اليوم",
    film: "The Hangover",
    poster: tmdbPoster("/A0uS9rHR56FeBtpjVki16M5xxSW.jpg"),
  },
  {
    mood: "romantic",
    text: "أبي فيلم رومانسي يدفّي القلب",
    film: "La La Land",
    poster: tmdbPoster("/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg"),
  },
  {
    mood: "mysterious",
    text: "أبي غموض يخليني أفكر فيه للصبح",
    film: "Shutter Island",
    poster: tmdbPoster("/nrmXQ0zcZUL8jFLrakWc90IR8z9.jpg"),
  },
];

export type Movie = {
  /** TMDB movie id; also the key in the watchlist. */
  id: number;
  titleAr: string;
  titleEn: string;
  year: number;
  /** TMDB score out of 10; null when nobody has voted yet. */
  rating: number | null;
  synopsis: string;
  reason: string;
  moods: MoodId[];
  poster: string | null;
};

export type RecommendResult = { movies: Movie[]; error: null | "unavailable" };

import { useState, type CSSProperties } from "react";

import { MOODS, type MoodId, type Movie } from "@/lib/moods";
import { readPosterColor } from "@/lib/poster-color";
import { useWatchlist } from "@/lib/watchlist";

export const glow = (color: string, delay = 0) =>
  ({ "--glow": color, animationDelay: `${delay}ms` }) as CSSProperties;

export function MoodPill(props: { mood: MoodId; pressed?: boolean; onClick?: () => void }) {
  const { mood, pressed, onClick } = props;
  if (!onClick) {
    return (
      <span className="pill" style={glow(MOODS[mood].color)}>
        {MOODS[mood].ar}
      </span>
    );
  }
  return (
    <button
      type="button"
      {...(pressed === undefined ? {} : { "aria-pressed": pressed })}
      onClick={onClick}
      className="pill"
      style={glow(MOODS[mood].color)}
    >
      {MOODS[mood].ar}
    </button>
  );
}

export function MovieCard(props: {
  movie: Movie;
  index: number;
  onMood?: (mood: MoodId) => void;
}) {
  const { movie, index, onMood } = props;
  const watchlist = useWatchlist();
  const saved = watchlist.has(movie.id);
  const [posterColor, setPosterColor] = useState<string | null>(null);
  const [posterFailed, setPosterFailed] = useState(false);
  const moodColor = MOODS[movie.moods[0] ?? "calm"].color;
  const poster = posterFailed ? null : movie.poster;

  return (
    <article
      className="tile tile-in flex flex-col"
      style={glow(posterColor ?? moodColor, 80 * index)}
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-muted">
        {poster ? (
          <img
            src={poster}
            alt={`ملصق فيلم ${movie.titleAr}`}
            crossOrigin="anonymous"
            loading={index < 3 ? "eager" : "lazy"}
            onLoad={(e) => setPosterColor(readPosterColor(e.currentTarget))}
            onError={() => setPosterFailed(true)}
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-end bg-tile p-6">
            <div aria-hidden className="glow-top" />
            <p className="text-4xl font-extralight leading-tight" dir="ltr">
              {movie.titleEn}
            </p>
          </div>
        )}
      </div>

      <div className="relative isolate flex flex-1 flex-col px-5 pb-6 pt-16">
        <div aria-hidden className="glow-under" />
        <h2 className="text-2xl font-light leading-snug">{movie.titleAr}</h2>
        <p className="label-mono mt-2 text-muted-foreground" dir="ltr">
          {movie.titleEn} · {movie.year}
        </p>
        <p className="label-mono mt-2 text-foreground" dir="ltr">
          TMDB {movie.rating == null ? "—" : `${movie.rating.toFixed(1)} / 10`}
        </p>
        {movie.synopsis && (
          <p className="mt-4 line-clamp-4 text-sm font-light leading-relaxed text-muted-foreground">
            {movie.synopsis}
          </p>
        )}
        <p className="mt-3 flex-1 text-base font-light leading-relaxed text-foreground/85">
          {movie.reason}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {movie.moods.map((id) => (
            <MoodPill key={id} mood={id} {...(onMood ? { onClick: () => onMood(id) } : {})} />
          ))}
        </div>
        <button
          type="button"
          aria-pressed={saved}
          onClick={() => (saved ? watchlist.remove(movie.id) : watchlist.add(movie))}
          className="pill mt-4 w-full py-3"
          style={glow("var(--foreground)")}
        >
          {saved ? "شيل من القائمة" : "أضف للقائمة"}
        </button>
      </div>
    </article>
  );
}

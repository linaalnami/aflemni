import { useState, type CSSProperties } from "react";

import { MOODS, type MoodId, type Movie } from "@/lib/moods";
import { useWatchlist } from "@/lib/watchlist";

/** Sets an element's mood colour (--tone) and its fade-in delay. */
export const tone = (color: string, delay = 0) =>
  ({ "--tone": color, animationDelay: `${delay}ms` }) as CSSProperties;

export function MoodPill(props: { mood: MoodId; pressed?: boolean; onClick?: () => void }) {
  const { mood, pressed, onClick } = props;
  if (!onClick) {
    return (
      <span className="pill">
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
  const [posterFailed, setPosterFailed] = useState(false);
  const moodColor = MOODS[movie.moods[0] ?? "calm"].color;
  const poster = posterFailed ? null : movie.poster;

  return (
    <article
      className="tile tile-in flex flex-col"
      style={{ animationDelay: `${80 * index}ms` }}
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-muted">
        {poster ? (
          <img
            src={poster}
            alt={`ملصق فيلم ${movie.titleAr}`}
            loading={index < 3 ? "eager" : "lazy"}
            onError={() => setPosterFailed(true)}
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-end bg-tile p-6">
            <p className="text-4xl font-semibold leading-tight" dir="ltr">
              {movie.titleEn}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col px-5 pb-6 pt-5">
        <h2 className="text-2xl font-semibold leading-snug">{movie.titleAr}</h2>
        <p className="label-caps mt-2 text-muted-foreground" dir="ltr">
          {movie.titleEn} · {movie.year}
        </p>
        <p className="label-caps mt-2 text-foreground" dir="ltr">
          TMDB {movie.rating == null ? "—" : `${movie.rating.toFixed(1)} / 10`}
        </p>
        {movie.synopsis && (
          <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-muted-foreground">
            {movie.synopsis}
          </p>
        )}
        <p className="reason mt-4 text-base leading-relaxed" style={tone(moodColor)}>
          {movie.reason}
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {movie.moods.map((id) => (
            <MoodPill key={id} mood={id} {...(onMood ? { onClick: () => onMood(id) } : {})} />
          ))}
        </div>
        <button
          type="button"
          aria-pressed={saved}
          onClick={() => (saved ? watchlist.remove(movie.id) : watchlist.add(movie))}
          className={saved ? "pill mt-4 w-full py-3" : "button-primary mt-4 w-full"}
        >
          {saved ? "شيل من القائمة" : "أضف للقائمة"}
        </button>
      </div>
    </article>
  );
}

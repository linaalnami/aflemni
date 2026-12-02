import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState, type CSSProperties, type FormEvent } from "react";

import { EXAMPLE_MOODS, MOOD_IDS, MOODS, type MoodId, type Movie } from "@/lib/moods";
import { readPosterColor } from "@/lib/poster-color";
import { recommendMovies } from "@/lib/recommend.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "افلمني — وش مزاجك الليلة؟" },
      { name: "description", content: "اكتب مزاجك الليلة وافلمني يقترح لك أفلام تناسبه." },
      { property: "og:title", content: "افلمني — وش مزاجك الليلة؟" },
      { property: "og:description", content: "اكتب مزاجك الليلة وافلمني يقترح لك أفلام تناسبه." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const glow = (color: string, delay = 0) =>
  ({ "--glow": color, animationDelay: `${delay}ms` }) as CSSProperties;

function Index() {
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<MoodId | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recommend = useServerFn(recommendMovies);
  const picks = useMutation({ mutationFn: (mood: string) => recommend({ data: { mood } }) });

  const movies = picks.data?.movies ?? [];
  const failed = picks.isError || picks.data?.error != null;
  const showResults = picks.isPending || movies.length > 0;

  function submit(event: FormEvent) {
    event.preventDefault();
    const mood = text.trim();
    if (!mood || picks.isPending) return;
    setFilter(null);
    picks.mutate(mood);
  }

  function useExample(example: string) {
    setText(example);
    inputRef.current?.focus();
  }

  if (showResults) {
    return (
      <Results
        mood={picks.variables ?? text}
        movies={movies}
        loading={picks.isPending}
        filter={filter}
        onFilter={setFilter}
        onBack={() => picks.reset()}
      />
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col gap-3 px-4 pb-10 pt-8">
      <header className="pb-4 text-center">
        <p className="label-mono text-muted-foreground" dir="ltr">
          Tonight
        </p>
        <h1 className="mt-2 text-6xl font-extralight leading-tight">افلمني</h1>
      </header>

      <form onSubmit={submit} className="tile tile-in p-5" style={glow("var(--mood-gray)")}>
        <div aria-hidden className="glow-bottom" />
        <label htmlFor="mood" className="block text-2xl font-light">
          وش مزاجك الليلة؟
        </label>
        <textarea
          id="mood"
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={300}
          rows={3}
          placeholder="اكتب اللي بخاطرك…"
          className="mt-3 w-full resize-none bg-transparent text-lg font-light leading-relaxed placeholder:text-muted-foreground focus:outline-hidden"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <p role="status" className="min-w-0 text-sm text-foreground">
            {failed ? "ما ضبطت معنا، جرّب مرة ثانية." : ""}
          </p>
          <button
            type="submit"
            disabled={!text.trim()}
            className="pill shrink-0 px-6 disabled:opacity-60"
            style={glow("var(--foreground)")}
          >
            اقترح لي
          </button>
        </div>
      </form>

      <p className="label-mono px-2 pt-4 text-muted-foreground" dir="ltr">
        Or pick a mood
      </p>

      <div className="grid grid-cols-2 gap-3">
        {EXAMPLE_MOODS.map((example, i) => (
          <button
            key={example.mood}
            type="button"
            onClick={() => useExample(example.text)}
            className={`tile tile-in flex flex-col justify-end p-5 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              i === 2 ? "col-span-2 h-56" : "h-72"
            }`}
            style={glow(MOODS[example.mood].color, 80 * (i + 1))}
          >
            <span aria-hidden className="glow-top" />
            <span className="text-base font-light leading-snug">{example.text}</span>
            <span className="label-mono mt-3 text-muted-foreground" dir="ltr">
              {MOODS[example.mood].en}
            </span>
          </button>
        ))}
      </div>
    </main>
  );
}

function Results(props: {
  mood: string;
  movies: Movie[];
  loading: boolean;
  filter: MoodId | null;
  onFilter: (mood: MoodId | null) => void;
  onBack: () => void;
}) {
  const { mood, movies, loading, filter, onFilter, onBack } = props;
  const present = MOOD_IDS.filter((id) => movies.some((m) => m.moods.includes(id)));
  const shown = filter ? movies.filter((m) => m.moods.includes(filter)) : movies;

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-12 pt-8">
      <header className="pb-6 text-center">
        <p className="label-mono text-muted-foreground" dir="ltr">
          Your picks
        </p>
        <h1 className="mt-2 text-5xl font-extralight leading-tight sm:text-6xl">
          {loading ? "ثواني بس…" : "هذي لك الليلة"}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base font-light text-muted-foreground">«{mood}»</p>
      </header>

      <div className="flex flex-wrap items-center justify-center gap-2 pb-6">
        <button type="button" onClick={onBack} className="pill" style={glow("var(--foreground)")}>
          مزاج ثاني
        </button>
        {present.length > 1 && (
          <>
            <button
              type="button"
              aria-pressed={filter === null}
              onClick={() => onFilter(null)}
              className="pill"
            >
              الكل
            </button>
            {present.map((id) => (
              <MoodPill key={id} mood={id} pressed={filter === id} onClick={() => onFilter(id)} />
            ))}
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? MOOD_IDS.slice(0, 3).map((id, i) => (
              <div
                key={id}
                className="tile tile-in h-[32rem]"
                style={glow(MOODS[id].color, 80 * i)}
              >
                <div aria-hidden className="glow-top opacity-60" />
              </div>
            ))
          : shown.map((movie, i) => (
              <MovieCard
                key={`${movie.titleEn}-${movie.year}`}
                movie={movie}
                index={i}
                onMood={onFilter}
              />
            ))}
      </div>
    </main>
  );
}

function MoodPill(props: { mood: MoodId; pressed?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      {...(props.pressed === undefined ? {} : { "aria-pressed": props.pressed })}
      onClick={props.onClick}
      className="pill"
      style={glow(MOODS[props.mood].color)}
    >
      {MOODS[props.mood].ar}
    </button>
  );
}

function MovieCard(props: { movie: Movie; index: number; onMood: (mood: MoodId) => void }) {
  const { movie, index, onMood } = props;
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
        <p className="mt-3 flex-1 text-base font-light leading-relaxed text-foreground/85">
          {movie.reason}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {movie.moods.map((id) => (
            <MoodPill key={id} mood={id} onClick={() => onMood(id)} />
          ))}
        </div>
      </div>
    </article>
  );
}

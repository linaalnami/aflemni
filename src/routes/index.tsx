import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState, type FormEvent } from "react";

import { glow, MoodPill, MovieCard } from "@/components/MovieCard";
import { EXAMPLE_MOODS, MOOD_IDS, MOODS, type MoodId, type Movie } from "@/lib/moods";
import { recommendMovies } from "@/lib/recommend.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "أفلمني — وش مزاجك الليلة؟" },
      { name: "description", content: "اكتب مزاجك الليلة وأفلمني يقترح لك أفلام تناسبه." },
      { property: "og:title", content: "أفلمني — وش مزاجك الليلة؟" },
      { property: "og:description", content: "اكتب مزاجك الليلة وأفلمني يقترح لك أفلام تناسبه." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<MoodId | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recommend = useServerFn(recommendMovies);
  const picks = useMutation({ mutationFn: (mood: string) => recommend({ data: { mood } }) });

  const movies = picks.data?.movies ?? [];
  const failed = picks.isError || picks.data?.error != null;
  const empty = !failed && picks.data != null && movies.length === 0;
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
        <h1 className="mt-2 text-6xl font-extralight leading-tight">أفلمني</h1>
        <Link to="/watchlist" className="pill mt-5">
          أبغى أشاهده
        </Link>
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
            {failed
              ? "ما ضبطت معنا، جرّب مرة ثانية."
              : empty
                ? "ما لقينا شي يناسب، جرّب وصف ثاني."
                : ""}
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
            className={`group tile tile-in flex flex-col justify-end p-5 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              i === 2 ? "col-span-2 h-56" : "h-72"
            }`}
            style={glow(MOODS[example.mood].color, 80 * (i + 1))}
          >
            <img
              src={example.poster}
              alt=""
              width={500}
              height={750}
              onError={(e) => {
                e.currentTarget.hidden = true;
              }}
              className="tile-poster group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:scale-100"
            />
            <span aria-hidden className="tile-veil" />
            <span aria-hidden className="glow-top opacity-20" />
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
        <Link to="/watchlist" className="pill">
          أبغى أشاهده
        </Link>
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
          ? [...MOOD_IDS, ...MOOD_IDS].slice(0, 6).map((id, i) => (
              <div
                key={i}
                className="tile tile-in h-[32rem]"
                style={glow(MOODS[id].color, 80 * i)}
              >
                <div aria-hidden className="glow-top opacity-60" />
              </div>
            ))
          : shown.map((movie, i) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                index={i}
                onMood={onFilter}
              />
            ))}
      </div>
    </main>
  );
}

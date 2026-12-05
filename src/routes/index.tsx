import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState, type FormEvent } from "react";

import { MoodPill, MovieCard, tone } from "@/components/MovieCard";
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
        <p className="label-caps text-muted-foreground" dir="ltr">
          Tonight
        </p>
        <h1 className="mt-2 text-6xl font-semibold leading-tight">أفلمني</h1>
        <Link to="/watchlist" className="pill mt-5">
          قائمة المشاهدة
        </Link>
      </header>

      <form onSubmit={submit} className="field tile-in p-4 sm:p-5">
        <label htmlFor="mood" className="block px-1 text-2xl font-semibold">
          وش مزاجك الليلة؟
        </label>
        <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="size-5 shrink-0 text-muted-foreground"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <textarea
            id="mood"
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            maxLength={300}
            rows={2}
            enterKeyHint="send"
            className="min-w-0 resize-none bg-transparent text-base leading-relaxed focus:outline-hidden sm:text-lg"
          />
          <button
            type="submit"
            aria-label="اقترح لي"
            disabled={!text.trim()}
            className="field-send"
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <path d="M19 12H5" />
              <path d="m11 6-6 6 6 6" />
            </svg>
          </button>
        </div>
        <p role="status" className="px-1 text-sm text-foreground empty:hidden mt-3">
          {failed
            ? "ما ضبطت معنا، جرّب مرة ثانية."
            : empty
              ? "ما لقينا شي يناسب، جرّب وصف ثاني."
              : ""}
        </p>
      </form>

      <p className="label-caps px-2 pt-4 text-muted-foreground" dir="ltr">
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
            style={tone(MOODS[example.mood].color, 80 * (i + 1))}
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
            <span className="text-base leading-snug">{example.text}</span>
            <span className="label-caps mt-3 text-muted-foreground" dir="ltr">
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
        <p className="label-caps text-muted-foreground" dir="ltr">
          Your picks
        </p>
        <h1 className="mt-2 text-5xl font-semibold leading-tight sm:text-6xl">
          {loading ? "ثواني بس…" : "هذي لك الليلة"}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base text-muted-foreground">«{mood}»</p>
      </header>

      <div className="flex flex-wrap items-center justify-center gap-2 pb-6">
        <button type="button" onClick={onBack} className="pill">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 shrink-0"
          >
            <path d="m4 11 8-7 8 7" />
            <path d="M6 10v10h12V10" />
          </svg>
          الرئيسية
        </button>
        <Link to="/watchlist" className="pill">
          قائمة المشاهدة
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
          ? Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                className="tile tile-in h-[32rem]"
                style={{ animationDelay: `${80 * i}ms` }}
              />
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

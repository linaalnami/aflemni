import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";

import { glow, MovieCard } from "@/components/MovieCard";
import { useWatchlist } from "@/lib/watchlist";

export const Route = createFileRoute("/watchlist")({
  head: () => ({
    meta: [
      { title: "أبغى أشاهده — افلمني" },
      { name: "description", content: "الأفلام اللي حفظتها عشان تشوفها بعدين." },
      { property: "og:title", content: "أبغى أشاهده — افلمني" },
      { property: "og:description", content: "الأفلام اللي حفظتها عشان تشوفها بعدين." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Watchlist,
});

function Watchlist() {
  const { movies } = useWatchlist();
  // The list lives in this browser, so wait until the page is live before showing it.
  const ready = useHydrated();

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-12 pt-8">
      <header className="pb-6 text-center">
        <p className="label-mono text-muted-foreground" dir="ltr">
          Watchlist
        </p>
        <h1 className="mt-2 text-5xl font-extralight leading-tight sm:text-6xl">أبغى أشاهده</h1>
      </header>

      <div className="flex justify-center pb-6">
        <Link to="/" className="pill" style={glow("var(--foreground)")}>
          مزاج جديد
        </Link>
      </div>

      {ready && movies.length === 0 && (
        <div className="tile tile-in mx-auto max-w-xl p-10 text-center" style={glow("var(--mood-gray)")}>
          <div aria-hidden className="glow-bottom" />
          <p className="text-xl font-light">قائمتك فاضية للحين.</p>
          <p className="mt-2 text-base font-light text-muted-foreground">
            اضغط «أضف للقائمة» على أي فيلم يعجبك وبتلقاه هنا.
          </p>
        </div>
      )}

      {ready && movies.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {movies.map((movie, i) => (
            <MovieCard key={movie.id} movie={movie} index={i} />
          ))}
        </div>
      )}
    </main>
  );
}

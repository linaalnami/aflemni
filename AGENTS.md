<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Movie picks come from one server function (`src/lib/recommend.functions.ts` → `recommend.server.ts`) calling the Anthropic Messages API directly with the user's own `ANTHROPIC_API_KEY` and a tool (`tool_choice: auto`; the model rejects forced tool calls) for the JSON shape; the browser never calls the model. Why: the user asked for their own Claude key instead of the Lovable AI Gateway.
- Poster, year and rating come from TMDB on the server (`src/lib/tmdb.server.ts`, `TMDB_API_KEY`, either key kind); a film TMDB does not have is dropped, so the model is asked for more films than are shown. TMDB is searched with `language=en-US` so the poster is the original English one, never a localized one. The Arabic title is TMDB's `language=ar` title when it contains Arabic letters, otherwise the model's MSA translation (`title_ar`). A poster may still be null; every card must render without one. Why: the user wants only films that exist on TMDB.
- The watchlist lives only in the browser's localStorage through `useWatchlist` in `src/lib/watchlist.ts`, keyed by TMDB id; render it only after hydration. Why: the user asked for localStorage, not accounts.
- The synopsis is written by the model (rules in the prompt in `recommend.server.ts`), never TMDB's overview. Why: the user wants it short and in Saudi dialect.
- Movie cards are the shared `src/components/MovieCard.tsx` on both results and watchlist. Why: one card layout.
- Moods, their colours and labels live only in `src/lib/moods.ts` and the `--mood-*` tokens in `src/styles.css`. Why: tiles, tags and the model's schema must agree.
- The look is flat: no gradients, glows or blurred colour layers. Shared styles are the `tile`, `tile-poster`, `tile-veil`, `field`, `field-send`, `pill`, `button-primary`, `reason`, `label-caps` and `tile-in` utilities in `src/styles.css`; reuse them. Why: the user asked for a clean look with no gradients or glow effects.
- Mood colours reach an element only through the `--tone` variable set by `tone()` in `MovieCard.tsx`, and only on the example tiles and a card's `reason` box; pills, tiles and buttons stay neutral. Why: the user limited the accent colours to those two places.
- One font family (IBM Plex Sans Arabic, weights 400 and 600): headings and the logo are `font-semibold`, body is regular; no mono font. Why: the user's brand font rule.
- The app is Arabic and right-to-left (`<html lang="ar" dir="rtl">`); wrap English labels in `dir="ltr"`. Why: mixed-direction text otherwise reorders.
- App icons and `manifest.webmanifest` are real files in `public/` (favicon, 192/512 manifest icons, apple-touch-icon), linked from `__root.tsx` head; installability is manifest-only, no service worker. Why: the user asked for a home-screen icon, not offline use.
- Example mood tiles use poster URLs stored in `EXAMPLE_MOODS` (`src/lib/moods.ts`), looked up on TMDB once at authoring time, drawn with `tile-poster` + `tile-veil`; never search TMDB to render the home screen. Why: the user wants no TMDB lookup on page load.

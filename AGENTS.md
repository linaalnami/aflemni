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

- Movie picks come from one server function (`src/lib/recommend.functions.ts` → `recommend.server.ts`) calling the Lovable AI Gateway with a strict JSON schema; the browser never calls the model. Why: keeps the key and prompt on the server.
- Posters are looked up on the server from the English Wikipedia API (no key) and may be null; every card must render without one. Why: no poster source with a key is connected.
- A card's glow colour is read in the browser from the loaded poster (`src/lib/poster-color.ts`), falling back to the movie's first mood colour. Why: poster hosts allow cross-origin reads, and it avoids image decoding on the server.
- Moods, their colours and labels live only in `src/lib/moods.ts` and the `--mood-*` tokens in `src/styles.css`. Why: tiles, tags and the model's schema must agree.
- Visual effects are the `tile`, `glow-*`, `pill`, `label-mono` and `tile-in` utilities in `src/styles.css`; reuse them instead of new gradients or animations. Why: one consistent look.
- The app is Arabic and right-to-left (`<html lang="ar" dir="rtl">`); wrap English mono labels in `dir="ltr"`. Why: mixed-direction text otherwise reorders.

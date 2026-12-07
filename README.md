# Aflemni

Design: follow the attached reference image closely.

- Pure black background, large rounded tiles (radius ~28px) with soft blurred color glows fading into black from one edge. No hard gradients, no glassmorphism, no emojis, no sparkle icons.

- Labels in small uppercase monospace font (e.g. "JetBrains Mono") for English, "IBM Plex Sans Arabic" for Arabic. Big thin heading at the top like "Overview".

- Home: the 3 example moods are glowing tiles in a grid, each with its own mood color (warm peach = light/funny, coral = romantic, lavender = mysterious, gray = calm/thoughtful). Tapping one fills the text box.

- Results: each movie card is a tile with the poster on top and a soft glow below it taken from the poster's main color, then the details.

- Mood tags shown as outlined pill buttons with thin colored borders, like the "Scenarios" buttons in the reference.

- Copy in short friendly Saudi Arabic, e.g. "وش مزاجك الليلة؟".

- Minimal motion: tiles fade in only.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://aflemni.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/54703c47-6c80-4ab2-bf7f-cbb33789fbdc).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

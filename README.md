# Portfolio

Damandeep Singh's portfolio. A scroll story: memoji with a laptop, a bio that lights up word by word, a projector for the projects, then the details and contact.

```
npm install
npm run dev
npm run build
```

## Changing things

- All text lives in `src/data/profile.ts`: `heroLine`, `bio`, `projects`, `experience` and the rest.
- To add a project, add it to `projects`. The projector gets one more slide on its own. Its picture comes from `src/components/Slides.tsx`.
- Scroll timing is the `T` object in `src/lib/scroll.ts`, measured in screen heights.
- Artwork is in `public/art`. The head is `head.webp` with `head-geo.png` (depth and eye shape) and `iris.png`.

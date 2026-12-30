# Tirage landing media

Every room, object and card here is AI-generated. **Show "AI-generated demo room" next to any of it**, and do not
claim "nothing else changed": these are mocks, not output from the real render pipeline.

| Page section (brief section 3) | Files |
|---|---|
| Hero: slider and mobile fallback | `hero/before.webp`, `hero/after.webp`, `hero/before-after.mp4` |
| Hero background on desktop: morph loop, 6.7s, label baked in | `loop/morph.mp4`, `loop/morph-poster.webp` |
| Sample picker: 4 rooms | `rooms/{living,bedroom,kitchen,office}-{before,after}.webp` |
| Style picker: 4 finishes | `styles/{warm,modern,industrial,coastal}.webp`, `styles/grid.webp` |
| Pull card: hero and in-demo | `cards/pull-card.png`, `cards/pull-card-demo.png` |
| Link preview, 1200x630 | `cards/og-card.jpg` |
| 3D tour: lazy-load | `tour/room.sog` (12 MB), `tour/room-poster.webp`, `tour/room-move.mp4` (no-WebGL fallback) |
| Proof strip: sofa, table, chair, lamp, olive tree, sideboard | `proof/turntables.mp4`, `proof/turntables-poster.webp` |
| Optional Mundus film loop | `film/mundus-film.mp4` |

## Notes
- `hero/before-after.mp4`, the turntables and the film have no label baked in.
- The sofa swings through a front arc. Its back is incomplete, so do not orbit it fully.
- The 3D room was checked along the rendered camera path only. Keep the viewer camera near that range.
  `components/Tour.tsx` loads it with PlayCanvas and limits the camera (checked in headless Chrome).
- With the 3D file, total media is above the ~10 MB target. Load it only when the visitor reaches that section.
- Tools: stills from an image model, cards composed in code (Fraunces, Instrument Sans), morph loop from LTX-2.5
  (free for commercial use under $10M annual revenue), room from Mundus (approval as stated by the owner,
  2026-12-30), sofa and table from Idol.
- Not included: brand icon and cover art.
- `sample/` holds the watermarked seeded renders the landing serves; `*-800.webp` and `*-thumb.webp` are small copies.

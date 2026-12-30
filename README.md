# Tirage web v1

The shell stays yours: pick one of six styles, render the change, and prove
nothing else changed. Web app for Tirage (BLD-34), built to the binding AI
spec in `ToxMon/ai-orchestrator` (`cursor-briefs/assets/truroom-ai-spec.md`)
and the locked design system (`cursor-briefs/assets/truroom-design-system.md`).

## Run

```
npm install
cp .env.example .env.local   # fill SURPLUS_* (server-side only, never committed)
npm run dev
```

Pages: `/` waitlist landing (first 100 emails get the free 3D walk), `/pipeline`
the POC (upload 1-4 photos, six-style picker, region mark, render, proof view),
`/demo` clip slots for the four GTM walkthroughs, `/pro` contractor preview panel.

## The pipeline (fixed workflow, not an agent loop)

intent rows -> teacher-tier edit (Surplus proxy, key server-side only) ->
SSIM shell gate (deterministic, server-side, target > 0.99 outside the marked
regions) -> critic agent (grounded to the ledger only, recommend-only) ->
rubric judge (different model family; golden-set duty runs in CI).

Every node reports what actually ran in the proof view. A gate failure returns
the original photo with the ledger intact and the reason; nothing drifted ever
surfaces. Each accepted run logs a training triple to `data/renders.jsonl`
(intent, mask, style, teacher model + params, render, critique, rubric, SSIM,
human keep/toss) for the v2 distill loop (trigger: >= 500 accepted renders).

## Eval gates

- `npm run eval:gate` - golden set + SSIM gate + build; a red gate blocks deploy.
  Golden set lives in `data/golden/manifest.jsonl` (room, before, after, rects);
  spec requires >= 25 labeled rooms before public launch (the scorecard says so
  while the set is short, so the POC can deploy without faking a pass).
- `npm run curator:nightly` - dataset curator: validates triples, quarantines
  malformed rows, exports accepted JSONL to `data/exports/`, logs count + keep rate.

## Landing page

`/` is demo-first: before/after hero, four sample rooms, a walkable 3D room, finishes, pull card, turntables, waitlist.
Media is in `public/tirage/` (map in its README). All of it is AI-generated: keep the "AI-generated demo room" labels.

## Deploy (any Node 20+ host)

`npm ci && npm run build && npm start` (port 3000), or build the `Dockerfile`.

- **The waitlist and render logs are files in `data/`.** Use a host with a persistent disk. On serverless hosts
  (Vercel, Netlify) they are lost, so move the waitlist to a database first.
- Run one instance. The spend guard keeps its counts in memory.
- Set `NEXT_PUBLIC_SITE_URL` before building so link previews resolve.
- Leave `SAMPLE_LIVE` empty until the shell gate has been checked against your edit model.
- Not built yet: signup to save renders (Neon Auth).

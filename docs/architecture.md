# Flip Flop: modular foundation (phase 1)

Baseline: 78226dc2054f085ba4e44acaacf650275ac2a44a27da647ca4ad38b2976c9833. This change is intentionally behaviour-preserving; no database changes or new editor UI.

- main.js composes controllers and routes global click events.
- core: toast, HTML escaping, PWA lifecycle.
- feed: selection, deck layout, navigation, rendering, ambient presentation.
- interactions: arrival trajectory, arrival animation, cube geometry, reverse face, reaction particles. stories.js coordinates gesture state and autoplay.
- media: audio player and poster export.
- posts: actions and existing renderer (components/post.js).
- social: inbox, sharing, votes; reaction-lab remains experimental.
- auth: existing Neon session adapter and account UI.
- storage: authenticated RPC transport, configurable VITE_NEON_RPC_URL; old social.js is a compatibility facade.
- CSS: ordered sections imported from app.css. Original cascade preserved in order; three relative asset URLs were rebased for their new directory. This is a safe first split, NOT a completed selector/override cleanup.

## State ownership
Navigation and legacy saves/notes: state.js/localStorage. Reading: IndexedDB in reading-interest.js. Account and existing votes: Neon. Repeat reactions: reaction-lab, local by default. No new persistence or migration. For publishing, use a content repository that can combine curated and authored posts and introduce validated author/media/draft contracts. Do not put video blobs in the DB or build bundle.

## Remaining gates
1. Browser/iPhone comparison with baseline (feed scrolling, cube, gelatin arrival, sources, audio, reactions, sharing, auth, PWA refresh).
2. CSS consolidation based on computed-style/visual tests, rather than deleting historical overrides speculatively.
3. Separate gesture and timer lifecycles further when editor is introduced; add teardown and shared focused-post state.
4. Consolidate local/remote reaction semantics and privacy of account-specific notes. Existing data model and API are unchanged.
5. Plan bounded feed rendering, selective service-worker cache, media validation, optional references, author permissions, upload and moderation. No video/editor feature implemented here.

Run npm test and npm run build. CI also runs a Chromium smoke test at a mobile viewport; this is not a substitute for real iPhone/Safari testing. The production branch may be used for the explicitly requested device comparison, preserving the baseline commit for rollback. Browser checks use Ubuntu 24.04 to avoid Playwright incompatibility with newer runner images.

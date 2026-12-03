# Cube drag and repeatable reactions (isolated experiment)

Run `npm ci` and `npm run dev -- --host 0.0.0.0`; open the URL printed by Vite (on iPhone use the Mac LAN address and /flipflop/). Main and GitHub Pages remain unchanged.

- The photo uses cover; cropping is expected.
- Drag left/right to scrub the cube; release to complete or snap back. Automatic playback is paused initially; play and page controls remain.
- Each reaction click emits one particle and increments its count, without switching posts. No automatic simulated particles. Previous demo and ordinary vote totals are still included in the displayed baseline.
- By default experimental counts persist locally per browser and account/guest. They do not change existing votes. Optional migration 0005 introduces isolated atomic counters; apply ONLY to an isolated test database, configure its auth and RPC endpoint, and opt in via VITE_MULTI_REACTIONS_REMOTE=true. No migration applied by this branch. For production, assess duplicate retries, moderation and abuse limits before enabling.

# Flip Flop data model

`migrations/0001_initial.sql` was applied to the dedicated development branch. The schema keeps public curated content separate from user-owned saves, notes, reactions, and collections.

Neon Auth owns identities under `neon_auth`; application records keep its user ID as an opaque text value. The future API must validate the Auth JWT and include that user ID in every user-data query. The browser must never connect to Postgres directly or receive `DATABASE_URL`.

Media files are referenced by URL for now. Store rights and source metadata with each item. If the app starts accepting uploads, use object storage for binary files and retain only object keys and metadata in Postgres.

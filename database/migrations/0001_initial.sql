CREATE SCHEMA IF NOT EXISTS flip_flop;

CREATE TABLE IF NOT EXISTS flip_flop.content_items (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('audio', 'image', 'carousel', 'idea')),
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  creator TEXT NOT NULL DEFAULT '',
  media_url TEXT,
  source_url TEXT,
  rights_note TEXT,
  license_label TEXT,
  rights_checked_at TIMESTAMPTZ,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS flip_flop.content_slides (
  item_id TEXT NOT NULL REFERENCES flip_flop.content_items(id) ON DELETE CASCADE,
  position SMALLINT NOT NULL CHECK (position >= 0),
  heading TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  visual_theme TEXT NOT NULL DEFAULT 'paper',
  PRIMARY KEY (item_id, position)
);

-- Neon Auth owns identities in neon_auth. Keep its user ID as an opaque text key;
-- the API verifies the session and scopes every query by that ID.
CREATE TABLE IF NOT EXISTS flip_flop.user_profiles (
  user_id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS flip_flop.saved_items (
  user_id TEXT NOT NULL,
  item_id TEXT NOT NULL REFERENCES flip_flop.content_items(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, item_id)
);

CREATE TABLE IF NOT EXISTS flip_flop.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  item_id TEXT NOT NULL REFERENCES flip_flop.content_items(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(body) <= 10000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS flip_flop.reactions (
  user_id TEXT NOT NULL,
  item_id TEXT NOT NULL REFERENCES flip_flop.content_items(id) ON DELETE CASCADE,
  reaction TEXT NOT NULL DEFAULT 'like' CHECK (reaction IN ('like')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, item_id, reaction)
);

CREATE TABLE IF NOT EXISTS flip_flop.collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, name)
);

CREATE TABLE IF NOT EXISTS flip_flop.collection_items (
  collection_id UUID NOT NULL REFERENCES flip_flop.collections(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL REFERENCES flip_flop.content_items(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (collection_id, item_id)
);

CREATE INDEX IF NOT EXISTS content_items_feed_idx ON flip_flop.content_items (published, created_at DESC);
CREATE INDEX IF NOT EXISTS content_items_category_idx ON flip_flop.content_items (category);
CREATE INDEX IF NOT EXISTS saved_items_user_idx ON flip_flop.saved_items (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS notes_user_idx ON flip_flop.notes (user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS collection_items_order_idx ON flip_flop.collection_items (collection_id, position, added_at);

INSERT INTO flip_flop.content_items
  (id, kind, category, title, description, creator, media_url, source_url, rights_note, license_label, rights_checked_at, published)
VALUES
  ('moonlight', 'audio', 'Sons que ficam', 'Sonata ao Luar — I. Adagio sostenuto', 'Uma versão MIDI sintetizada para deixar o pensamento andar sem pressa.', 'Ludwig van Beethoven', 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Moonlight_Sonata.ogg', 'https://commons.wikimedia.org/wiki/File:Moonlight_Sonata.ogg', 'O Commons informa que o OGG foi convertido de MIDI e marca o arquivo como domínio público; fonte MIDI atribuída a Berners (1908), edição de A. Winterberger.', 'Public Domain Mark 1.0', now(), TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO flip_flop.content_slides (item_id, position, heading, body, visual_theme)
VALUES
  ('moonlight', 0, 'Há músicas que parecem abrir uma janela.', 'Sonata nº 14 · 1801', 'sound'),
  ('moonlight', 1, 'Beethoven publicou a sonata em 1802.', 'O apelido “ao luar” veio depois.', 'sound'),
  ('moonlight', 2, 'Três movimentos. Um mundo inteiro.', 'Op. 27, nº 2 · dó sustenido menor', 'sound')
ON CONFLICT (item_id, position) DO NOTHING;

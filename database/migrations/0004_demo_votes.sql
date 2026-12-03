CREATE TABLE IF NOT EXISTS flip_flop.demo_vote_totals (
  item_id text PRIMARY KEY REFERENCES flip_flop.content_items(id),
  flips integer NOT NULL CHECK (flips >= 0),
  flops integer NOT NULL CHECK (flops >= 0)
);

INSERT INTO flip_flop.demo_vote_totals (item_id, flips, flops) VALUES
  ('balkh-nome-na-receita', 35, 4),
  ('fosbury-colchao', 22, 2),
  ('terra-reflexo-voyager', 41, 0),
  ('smith-oficina-de-alfinetes', 3, 19),
  ('jacquard-desenho-em-furos', 8, 26),
  ('machado-a-emenda', 17, 11),
  ('gilman-caderno-escondido', 4, 21),
  ('onda-fuji', 28, 3)
ON CONFLICT (item_id) DO UPDATE SET flips=excluded.flips, flops=excluded.flops;

CREATE OR REPLACE FUNCTION social.vote_summary()
RETURNS TABLE(item_id text, flips bigint, flops bigint, mine smallint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
  WITH actual AS (
    SELECT r.item_id, count(*) FILTER (WHERE direction=1) AS flips,
      count(*) FILTER (WHERE direction=-1) AS flops,
      max(direction) FILTER (WHERE user_id=auth.user_id()::text) AS mine
    FROM flip_flop.reactions r GROUP BY r.item_id
  )
  SELECT coalesce(a.item_id,d.item_id), coalesce(a.flips,0)+coalesce(d.flips,0),
    coalesce(a.flops,0)+coalesce(d.flops,0), coalesce(a.mine,0)::smallint
  FROM actual a FULL JOIN flip_flop.demo_vote_totals d USING (item_id)
$$;

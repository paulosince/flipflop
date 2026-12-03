ALTER TABLE flip_flop.reactions ADD COLUMN IF NOT EXISTS direction smallint NOT NULL DEFAULT 1 CHECK (direction IN (-1,1));

CREATE OR REPLACE FUNCTION social.vote_summary()
RETURNS TABLE(item_id text, flips bigint, flops bigint, mine smallint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
  SELECT r.item_id, count(*) FILTER (WHERE direction=1), count(*) FILTER (WHERE direction=-1),
    coalesce(max(direction) FILTER (WHERE user_id=auth.user_id()::text),0)::smallint
  FROM flip_flop.reactions r GROUP BY r.item_id
$$;

CREATE OR REPLACE FUNCTION social.set_vote(post text, choice integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE actor text := auth.user_id()::text;
BEGIN
  IF actor IS NULL THEN RAISE EXCEPTION 'Login necessário'; END IF;
  IF choice IS NULL OR choice NOT IN (-1,0,1) THEN RAISE EXCEPTION 'Voto inválido'; END IF;
  IF choice = 0 THEN
    DELETE FROM flip_flop.reactions WHERE user_id=actor AND item_id=post;
  ELSE
    INSERT INTO flip_flop.reactions(user_id,item_id,direction) VALUES(actor,post,choice)
      ON CONFLICT (user_id,item_id,reaction) DO UPDATE SET direction=excluded.direction;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION social.like_summary()
RETURNS TABLE(item_id text, total bigint, mine boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
  SELECT r.item_id,count(*),bool_or(user_id=auth.user_id()::text) FROM flip_flop.reactions r WHERE direction=1 GROUP BY r.item_id
$$;

CREATE OR REPLACE FUNCTION social.set_like(post text, wanted boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
  IF wanted THEN PERFORM social.set_vote(post,1);
  ELSE DELETE FROM flip_flop.reactions WHERE user_id=auth.user_id()::text AND item_id=post AND direction=1;
  END IF;
END $$;

REVOKE ALL ON FUNCTION social.vote_summary(), social.set_vote(text,integer) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION social.vote_summary(), social.set_vote(text,integer) TO authenticated;

NOTIFY pgrst, 'reload schema';

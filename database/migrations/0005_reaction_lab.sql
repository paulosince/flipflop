-- Optional experiment only; do not apply to the production database.
CREATE TABLE IF NOT EXISTS flip_flop.reaction_lab_counts (
 user_id text NOT NULL,
 item_id text NOT NULL REFERENCES flip_flop.content_items(id) ON DELETE CASCADE,
 direction smallint NOT NULL CHECK (direction IN (-1,1)),
 total bigint NOT NULL DEFAULT 0 CHECK(total >= 0),
 PRIMARY KEY(user_id,item_id,direction)
);
ALTER TABLE flip_flop.reaction_lab_counts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON flip_flop.reaction_lab_counts FROM PUBLIC, authenticated;
CREATE OR REPLACE FUNCTION social.reaction_lab_add(post text, choice integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE actor text := auth.user_id()::text;
BEGIN
 IF actor IS NULL THEN RAISE EXCEPTION 'Login necessário'; END IF;
 IF choice IS NULL OR choice NOT IN (-1,1) THEN RAISE EXCEPTION 'Reação inválida'; END IF;
 INSERT INTO flip_flop.reaction_lab_counts AS c(user_id,item_id,direction,total)
 VALUES(actor,post,choice,1)
 ON CONFLICT(user_id,item_id,direction) DO UPDATE SET total=c.total+1;
END $$;
CREATE OR REPLACE FUNCTION social.reaction_lab_summary()
RETURNS TABLE(item_id text,flips bigint,flops bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT c.item_id,coalesce(sum(c.total) FILTER(WHERE direction=1),0)::bigint,
 coalesce(sum(c.total) FILTER(WHERE direction=-1),0)::bigint
 FROM flip_flop.reaction_lab_counts c WHERE auth.user_id() IS NOT NULL GROUP BY c.item_id
$$;
REVOKE ALL ON FUNCTION social.reaction_lab_add(text,integer),social.reaction_lab_summary() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION social.reaction_lab_add(text,integer),social.reaction_lab_summary() TO authenticated;
NOTIFY pgrst,'reload schema';

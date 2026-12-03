CREATE TABLE IF NOT EXISTS flip_flop.comments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 item_id text NOT NULL REFERENCES flip_flop.content_items(id),
 author_id text NOT NULL,
 parent_id uuid REFERENCES flip_flop.comments(id),
 body text NOT NULL CHECK(char_length(btrim(body)) BETWEEN 1 AND 2000),
 created_at timestamptz NOT NULL DEFAULT now(),
 deleted boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS flip_flop.comment_votes (
 comment_id uuid NOT NULL REFERENCES flip_flop.comments(id),
 user_id text NOT NULL,
 direction smallint NOT NULL CHECK(direction IN (-1,1)),
 PRIMARY KEY(comment_id,user_id)
);

CREATE INDEX IF NOT EXISTS comments_item_date_idx ON flip_flop.comments(item_id,created_at DESC,id);

CREATE INDEX IF NOT EXISTS comments_parent_idx ON flip_flop.comments(parent_id);

ALTER TABLE flip_flop.comments ENABLE ROW LEVEL SECURITY;

ALTER TABLE flip_flop.comment_votes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON flip_flop.comments,flip_flop.comment_votes FROM PUBLIC,authenticated;

CREATE OR REPLACE FUNCTION social.list_comments(post text, before_date timestamptz DEFAULT NULL, before_id uuid DEFAULT NULL)
RETURNS TABLE(id uuid,parent_id uuid,body text,author_name text,avatar_url text,created_at timestamptz,flips bigint,flops bigint,mine smallint,is_author boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT c.id,c.parent_id,CASE WHEN c.deleted THEN 'Comentário removido' ELSE c.body END,
 CASE WHEN c.deleted THEN '' ELSE coalesce(u.name::text,'Usuário') END,
 CASE WHEN c.deleted THEN NULL ELSE u.image::text END,c.created_at,
 coalesce(v.flips,0),coalesce(v.flops,0),coalesce(v.mine,0)::smallint,
 c.author_id=auth.user_id()::text AND NOT c.deleted
 FROM flip_flop.comments c
 LEFT JOIN neon_auth."user" u ON u.id::text=c.author_id
 LEFT JOIN LATERAL (SELECT count(*) FILTER(WHERE direction=1) flips,count(*) FILTER(WHERE direction=-1) flops,max(direction) FILTER(WHERE user_id=auth.user_id()::text) mine FROM flip_flop.comment_votes WHERE comment_id=c.id AND NOT c.deleted) v ON true
 WHERE auth.user_id() IS NOT NULL AND c.item_id=post
 AND EXISTS(SELECT 1 FROM flip_flop.content_items p WHERE p.id=post AND p.published)
 AND (before_date IS NULL OR (c.created_at,c.id)<(before_date,before_id))
 ORDER BY c.created_at DESC,c.id DESC LIMIT 51
$$;

CREATE OR REPLACE FUNCTION social.add_comment(post text, message text, reply_to uuid DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE actor text:=auth.user_id()::text; new_id uuid;
BEGIN
 IF actor IS NULL THEN RAISE EXCEPTION 'Login necessário'; END IF;
 IF message IS NULL OR char_length(btrim(message)) NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'Comentário inválido'; END IF;
 IF NOT EXISTS(SELECT 1 FROM flip_flop.content_items WHERE id=post AND published) THEN RAISE EXCEPTION 'Post indisponível'; END IF;
 IF reply_to IS NOT NULL AND NOT EXISTS(SELECT 1 FROM flip_flop.comments WHERE id=reply_to AND item_id=post AND parent_id IS NULL AND NOT deleted) THEN RAISE EXCEPTION 'Resposta inválida'; END IF;
 IF (SELECT count(*) FROM flip_flop.comments WHERE author_id=actor AND created_at>now()-interval '1 minute')>=12 THEN RAISE EXCEPTION 'Aguarde antes de comentar novamente'; END IF;
 INSERT INTO flip_flop.comments(item_id,author_id,parent_id,body) VALUES(post,actor,reply_to,btrim(message)) RETURNING id INTO new_id;
 RETURN new_id;
END $$;

CREATE OR REPLACE FUNCTION social.vote_comment(target uuid, choice integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE actor text:=auth.user_id()::text;
BEGIN
 IF actor IS NULL THEN RAISE EXCEPTION 'Login necessário'; END IF;
 IF choice IS NULL OR choice NOT IN (-1,0,1) THEN RAISE EXCEPTION 'Reação inválida'; END IF;
 IF NOT EXISTS(SELECT 1 FROM flip_flop.comments c JOIN flip_flop.content_items p ON p.id=c.item_id WHERE c.id=target AND NOT c.deleted AND p.published) THEN RAISE EXCEPTION 'Comentário indisponível'; END IF;
 IF choice=0 THEN DELETE FROM flip_flop.comment_votes WHERE comment_id=target AND user_id=actor;
 ELSE INSERT INTO flip_flop.comment_votes(comment_id,user_id,direction) VALUES(target,actor,choice) ON CONFLICT(comment_id,user_id) DO UPDATE SET direction=excluded.direction;
 END IF;
END $$;

REVOKE ALL ON FUNCTION social.list_comments(text,timestamptz,uuid),social.add_comment(text,text,uuid),social.vote_comment(uuid,integer) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION social.list_comments(text,timestamptz,uuid),social.add_comment(text,text,uuid),social.vote_comment(uuid,integer) TO authenticated;

NOTIFY pgrst,'reload schema';

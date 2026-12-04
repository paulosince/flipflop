BEGIN;

-- Membership is provisioned by the owner, never by a browser or by an e-mail supplied in a request.
CREATE TABLE IF NOT EXISTS flip_flop.administrators (
  user_id uuid PRIMARY KEY,
  verified_email text NOT NULL CHECK (verified_email=lower(btrim(verified_email)) AND verified_email LIKE '%@%')
);
ALTER TABLE flip_flop.administrators ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON flip_flop.administrators FROM PUBLIC, authenticated, anonymous;

CREATE OR REPLACE FUNCTION social.account_role()
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog
AS $$
  SELECT CASE
    WHEN auth.user_id() IS NULL THEN 'guest'
    WHEN EXISTS (
      SELECT 1
      FROM flip_flop.administrators AS a
      JOIN neon_auth."user" AS u ON u.id=a.user_id
      WHERE a.user_id::text=auth.user_id()::text
        AND u."emailVerified" IS TRUE AND lower(u.email)=a.verified_email
        AND EXISTS (SELECT 1 FROM neon_auth.account AS p WHERE p."userId"=u.id AND p."providerId"='google')
    ) THEN 'admin' ELSE 'member' END
$$;

CREATE OR REPLACE FUNCTION social.admin_music_demo(demo_id text)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog
AS $$
  SELECT CASE WHEN social.account_role()='admin' AND demo_id='beautiful-things' THEN
    pg_catalog.jsonb_build_object(
      'id','beautiful-things',
      'name','Beautiful Things (Slowed Down)',
      'artist','Benson Boone',
      'links',pg_catalog.jsonb_build_array(
        pg_catalog.jsonb_build_array('Apple Music','https://music.apple.com/br/song/beautiful-things-slowed-down/1732575549'),
        pg_catalog.jsonb_build_array('Spotify','https://open.spotify.com/track/2WkqbfeY2YnhWcuAdIjQOx')
      )
    ) ELSE NULL END
$$;

REVOKE ALL ON FUNCTION social.account_role(), social.admin_music_demo(text) FROM PUBLIC, authenticated, anonymous;
GRANT EXECUTE ON FUNCTION social.account_role(), social.admin_music_demo(text) TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;

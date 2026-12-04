BEGIN;

-- Owner-approved e-mails are provisioned separately, never committed here.
ALTER TABLE flip_flop.administrators DROP CONSTRAINT administrators_pkey, ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE flip_flop.administrators ADD PRIMARY KEY (verified_email), ADD UNIQUE (user_id);

CREATE OR REPLACE FUNCTION social.account_role() RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
  SELECT CASE WHEN auth.user_id() IS NULL THEN 'guest'
    WHEN EXISTS (SELECT 1 FROM neon_auth."user" u JOIN flip_flop.administrators a ON a.verified_email=lower(u.email)
      WHERE u.id::text=auth.user_id()::text AND u."emailVerified" IS TRUE
      AND (a.user_id IS NULL OR a.user_id=u.id)
      AND EXISTS (SELECT 1 FROM neon_auth.account p WHERE p."userId"=u.id AND p."providerId"='google'))
    THEN 'admin' ELSE 'member' END
$$;

NOTIFY pgrst,'reload schema';
COMMIT;

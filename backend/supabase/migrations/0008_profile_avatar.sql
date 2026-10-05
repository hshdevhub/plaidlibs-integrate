-- 0008_profile_avatar.sql
-- Profile pictures. Stores the B2 object key (not a URL), like the image
-- columns — the public URL is derived at read time so a bucket/CDN change
-- doesn't strand every avatar. Null means "no upload": the app then falls
-- back to the OAuth provider's photo, then the stock image.
alter table public.profiles
  add column if not exists avatar_b2_key text;

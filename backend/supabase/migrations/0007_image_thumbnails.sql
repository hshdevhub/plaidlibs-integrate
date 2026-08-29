-- 0007_image_thumbnails.sql
-- Store a small thumbnail alongside each PlaidMaGen image so the gallery grid
-- can load fast while the full-size modal/popup still serves the original.
alter table public.plaidmaggen_images
  add column if not exists thumb_b2_key text;

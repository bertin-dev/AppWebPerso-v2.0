-- =============================================================================
-- Missions : un lien par plateforme (Web = colonne url existante, + Android, + iOS)
-- =============================================================================
alter table public.missions
  add column if not exists android_url text,   -- Play Store / APK
  add column if not exists ios_url text;       -- App Store / TestFlight

-- Les liens déjà saisis vers un store passent dans la bonne colonne
update public.missions set android_url = url, url = null
  where android_url is null and url ilike '%play.google.com%';
update public.missions set ios_url = url, url = null
  where ios_url is null and (url ilike '%apps.apple.com%' or url ilike '%testflight.apple.com%');

alter table public.user_settings
  add column if not exists theme text not null default 'violet',
  add column if not exists visible_modules jsonb;

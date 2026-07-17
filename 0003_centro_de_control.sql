create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  sleep_hours numeric(4,1),
  mood smallint check (mood between 1 and 5),
  screen_time_minutes int,
  habit_completions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, log_date)
);

-- Tabla separada (no depende de "profiles", que todavía no existe
-- en tu base hasta que armes la Fase 2 de Stripe).
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  monthly_budget numeric(10,2),
  updated_at timestamptz not null default now()
);

alter table public.habits enable row level security;
alter table public.daily_logs enable row level security;
alter table public.user_settings enable row level security;

create policy "owner_full_access_habits" on public.habits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "owner_full_access_daily_logs" on public.daily_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "owner_full_access_settings" on public.user_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

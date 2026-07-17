create table if not exists public.daily_briefs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  brief_date date not null default current_date,
  content text not null,
  created_at timestamptz not null default now(),
  unique (user_id, brief_date)
);

alter table public.daily_briefs enable row level security;

create policy "owner_select_briefs" on public.daily_briefs
  for select using (auth.uid() = user_id);

create policy "owner_insert_briefs" on public.daily_briefs
  for insert with check (auth.uid() = user_id);

create policy "owner_delete_briefs" on public.daily_briefs
  for delete using (auth.uid() = user_id);

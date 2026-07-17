create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  board_type text not null default 'tasks',
  created_at timestamptz not null default now()
);

create table if not exists public.columns (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  name text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  column_id uuid not null references public.columns(id) on delete cascade,
  title text not null,
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high')),
  position int not null default 0,
  custom_fields jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.boards enable row level security;
alter table public.columns enable row level security;
alter table public.cards enable row level security;

-- En boards el dueño es directo: comparamos auth.uid() contra owner_id
create policy "owner_full_access_boards" on public.boards
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- En columns no hay owner_id propio, así que subimos hasta boards
create policy "owner_full_access_columns" on public.columns
  for all using (
    exists (select 1 from public.boards b where b.id = columns.board_id and b.owner_id = auth.uid())
  ) with check (
    exists (select 1 from public.boards b where b.id = columns.board_id and b.owner_id = auth.uid())
  );

-- En cards subimos dos niveles: cards -> columns -> boards
create policy "owner_full_access_cards" on public.cards
  for all using (
    exists (
      select 1 from public.columns c
      join public.boards b on b.id = c.board_id
      where c.id = cards.column_id and b.owner_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.columns c
      join public.boards b on b.id = c.board_id
      where c.id = cards.column_id and b.owner_id = auth.uid()
    )
  );

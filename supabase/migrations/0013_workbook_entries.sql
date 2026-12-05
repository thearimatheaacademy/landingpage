-- The Arimathea Blueprint workbook, filled in inside the student portal.
-- One row per workbook page per student; `data` holds that page's answers.
-- Private to the student: there is deliberately no admin policy, so answers never appear in the dashboard.

create table public.workbook_entries (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  page       text not null check (page ~ '^[a-z0-9.]{1,40}$'),
  data       jsonb not null default '{}' check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 200000),
  updated_at timestamptz not null default now(),
  primary key (user_id, page)
);
create trigger workbook_entries_touch before update on public.workbook_entries
  for each row execute function public.touch_updated_at();

alter table public.workbook_entries enable row level security;

create policy "own workbook" on public.workbook_entries for all to authenticated
  using (user_id = (select auth.uid()) and (select private.is_student()))
  with check (user_id = (select auth.uid()) and (select private.is_student()));

create type public.app_role as enum ('admin', 'player');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  created_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Signed-in users read profiles" on public.profiles for select to authenticated using (true);
create policy "Users update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Own roles or admin read roles" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins grant roles" on public.user_roles for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins revoke roles" on public.user_roles for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), split_part(new.email, '@', 1)));
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  sort_order int not null default 0
);
grant select on public.teams to anon;
grant select, update on public.teams to authenticated;
grant all on public.teams to service_role;
alter table public.teams enable row level security;
create policy "Anyone reads teams" on public.teams for select to anon, authenticated using (true);
create policy "Admins update teams" on public.teams for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

insert into public.teams (name, category, sort_order) values
  ('Recreativos Saetabis', 'Segunda Autonómica', 1),
  ('Dental Pablo Fos Xàtiva B', 'Primera Provincial', 2),
  ('Nacherfix Xàtiva C', null, 3),
  ('Primitiva de Xàtiva D', null, 4),
  ('Promoción', null, 5);

create table public.chronicles (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  round_number int not null check (round_number between 1 and 11),
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  author_name text not null default '',
  body text not null default '',
  photo_paths text[] not null default '{}',
  audio_path text,
  created_at timestamptz not null default now(),
  published_at timestamptz,
  wp_link text
);
create index chronicles_team_idx on public.chronicles (team_id, round_number);
create index chronicles_author_idx on public.chronicles (author_id);
create index chronicles_created_idx on public.chronicles (created_at desc, id);
grant select on public.chronicles to anon;
grant select, insert, delete on public.chronicles to authenticated;
grant all on public.chronicles to service_role;
alter table public.chronicles enable row level security;
create policy "Anon reads chronicles" on public.chronicles for select to anon using (true);
create policy "Signed-in reads chronicles" on public.chronicles for select to authenticated using (true);
create policy "Club players post chronicles" on public.chronicles for insert to authenticated
  with check (author_id = (select auth.uid()) and (
    (select public.has_role((select auth.uid()), 'player')) or (select public.has_role((select auth.uid()), 'admin'))));
create policy "Authors and admins delete chronicles" on public.chronicles for delete to authenticated
  using (author_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create table public.chronicle_reports (
  id uuid primary key default gen_random_uuid(),
  chronicle_id uuid not null references public.chronicles(id) on delete cascade,
  reporter_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  reason text not null default '',
  created_at timestamptz not null default now()
);
create index chronicle_reports_chronicle_idx on public.chronicle_reports (chronicle_id);
create index chronicle_reports_reporter_idx on public.chronicle_reports (reporter_id);
grant select, insert on public.chronicle_reports to authenticated;
grant all on public.chronicle_reports to service_role;
alter table public.chronicle_reports enable row level security;
create policy "Users report chronicles" on public.chronicle_reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));
create policy "Admins read reports" on public.chronicle_reports for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.user_blocks (
  blocker_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id)
);
create index user_blocks_blocked_idx on public.user_blocks (blocked_id);
grant select, insert, delete on public.user_blocks to authenticated;
grant all on public.user_blocks to service_role;
alter table public.user_blocks enable row level security;
create policy "Users read own blocks" on public.user_blocks for select to authenticated using (blocker_id = (select auth.uid()));
create policy "Users add own blocks" on public.user_blocks for insert to authenticated with check (blocker_id = (select auth.uid()));
create policy "Users remove own blocks" on public.user_blocks for delete to authenticated using (blocker_id = (select auth.uid()));

create table public.press_notes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  url text not null unique,
  source text not null default '',
  published_at timestamptz,
  created_at timestamptz not null default now()
);
create index press_notes_published_idx on public.press_notes (published_at desc nulls last, id);
grant select on public.press_notes to anon, authenticated;
grant all on public.press_notes to service_role;
alter table public.press_notes enable row level security;
create policy "Anyone reads press notes" on public.press_notes for select to anon, authenticated using (true);

create policy "Anyone reads chronicle files" on storage.objects for select to anon, authenticated
  using (bucket_id = 'cronicas');
create policy "Users upload chronicle files to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'cronicas' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users delete own chronicle files" on storage.objects for delete to authenticated
  using (bucket_id = 'cronicas' and (storage.foldername(name))[1] = (select auth.uid())::text);
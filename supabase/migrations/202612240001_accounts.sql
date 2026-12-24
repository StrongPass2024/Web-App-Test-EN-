begin;
create table public.folio_profiles (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  display_name text not null default '' check (length(display_name) <= 80),
  role text not null default 'student' check (role in ('student','teacher','admin'))
);
create table public.folio_progress (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  revision uuid not null default gen_random_uuid(),
  payload jsonb not null check (payload->>'format' = 'folio-backup' and jsonb_typeof(payload->'data') = 'object')
);
alter table public.folio_profiles enable row level security;
alter table public.folio_progress enable row level security;
revoke all on public.folio_profiles, public.folio_progress from anon, authenticated, public;
grant select, insert(display_name), update(display_name) on public.folio_profiles to authenticated;
grant select, insert(id,payload), update(payload,revision) on public.folio_progress to authenticated;
create policy profile_owner on public.folio_profiles to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy progress_owner on public.folio_progress to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- No argument can target a different user. Membership and learner rows cascade.
create function public.folio_delete_me(confirmation text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or confirmation is distinct from 'DELETE' then raise exception 'Confirmation required'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.folio_delete_me(text) from public, anon;
grant execute on function public.folio_delete_me(text) to authenticated;
commit;

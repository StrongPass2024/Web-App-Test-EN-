begin;
create table public.folio_tutor_usage(
  id uuid primary key references auth.users on delete cascade,
  day date not null,
  turns integer not null
);
alter table public.folio_tutor_usage enable row level security;
revoke all on public.folio_tutor_usage from public, anon, authenticated;
create function public.folio_tutor_turn() returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.folio_tutor_usage as u values (auth.uid(),current_date,1)
  on conflict (id) do update set day=current_date,
    turns=case when u.day=current_date then u.turns+1 else 1 end
  where u.day <> current_date or u.turns < 20;
  return found;
end $$;
revoke all on function public.folio_tutor_turn() from public, anon;
grant execute on function public.folio_tutor_turn() to authenticated;
commit;

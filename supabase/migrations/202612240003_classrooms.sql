begin;
create table public.folio_rooms (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check(length(trim(title)) between 1 and 120),
  code text unique not null default upper(left(replace(gen_random_uuid()::text,'-',''),12))
);
create table public.folio_members (
  room_id uuid references public.folio_rooms on delete cascade,
  student_id uuid default auth.uid() references auth.users on delete cascade,
  nickname text not null,
  primary key(room_id,student_id)
);
create table public.folio_tasks (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.folio_rooms on delete cascade,
  prompt text not null check(length(trim(prompt)) between 1 and 10000),
  due_at timestamptz not null check(isfinite(due_at))
);
create table public.folio_work (
  task_id uuid references public.folio_tasks on delete cascade,
  student_id uuid default auth.uid() references auth.users on delete cascade,
  answer text not null check(length(trim(answer)) between 1 and 10000),
  submitted_at timestamptz not null default now(),
  score smallint check(score between 0 and 100),
  feedback text check(length(feedback)<=3000),
  primary key(task_id,student_id)
);
alter table public.folio_rooms enable row level security;
alter table public.folio_members enable row level security;
alter table public.folio_tasks enable row level security;
alter table public.folio_work enable row level security;
revoke all on public.folio_rooms,public.folio_members,public.folio_tasks,public.folio_work from public,anon,authenticated;
grant select,insert(title) on public.folio_rooms to authenticated;
grant select on public.folio_members to authenticated;
grant select,insert(room_id,prompt,due_at) on public.folio_tasks to authenticated;
grant select,insert(task_id,answer),update(feedback,score) on public.folio_work to authenticated;

create function public.folio_join(invite text) returns void language plpgsql security definer set search_path='' as $$
declare room uuid; alias_name text;
begin
  select id into room from public.folio_rooms where code=upper(trim(invite)) and owner_id<>auth.uid();
  select display_name into alias_name from public.folio_profiles where id=auth.uid();
  if room is null or coalesce(trim(alias_name),'')='' then raise exception 'Check code and profile'; end if;
  insert into public.folio_members(room_id,student_id,nickname) values(room,auth.uid(),alias_name) on conflict do nothing;
end $$;
-- Avoid recursive membership policies and do not expose invite codes to students.
create function public.folio_owner(room uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.folio_rooms r join public.folio_profiles p on p.id=r.owner_id
    where r.id=room and r.owner_id=auth.uid() and p.role in ('teacher','admin'))
$$;
revoke all on function public.folio_join(text),public.folio_owner(uuid) from public,anon;
grant execute on function public.folio_join(text),public.folio_owner(uuid) to authenticated;
create policy room_teacher on public.folio_rooms for insert to authenticated with check(
  owner_id=auth.uid() and exists(select 1 from public.folio_profiles where id=auth.uid() and role in ('teacher','admin'))
);
create policy room_read on public.folio_rooms for select to authenticated using (owner_id=auth.uid());
create policy members_read on public.folio_members for select to authenticated using(student_id=auth.uid() or public.folio_owner(room_id));
create policy tasks_read on public.folio_tasks for select to authenticated using(public.folio_owner(room_id) or exists(
  select 1 from public.folio_members m where m.room_id=folio_tasks.room_id and m.student_id=auth.uid()
));
create policy assign on public.folio_tasks for insert to authenticated with check(public.folio_owner(room_id) and due_at>now());
create policy work_read on public.folio_work for select to authenticated using(student_id=auth.uid() or exists(
  select 1 from public.folio_tasks t where t.id=task_id and public.folio_owner(t.room_id)
));
create policy submit on public.folio_work for insert to authenticated with check(student_id=auth.uid() and exists(
  select 1 from public.folio_tasks t join public.folio_members m on m.room_id=t.room_id
  where t.id=task_id and m.student_id=auth.uid() and t.due_at>=now()
));
create policy grade on public.folio_work for update to authenticated using(exists(
  select 1 from public.folio_tasks t where t.id=task_id and public.folio_owner(t.room_id)
));
commit;

begin;

-- Existing members keep their access. New invitations create a pending request.
alter table public.folio_members add column approved boolean not null default true;
alter table public.folio_members alter column approved set default false;
grant update(approved) on public.folio_members to authenticated;
create policy approve_members on public.folio_members for update to authenticated
  using(public.folio_owner(room_id)) with check(public.folio_owner(room_id));

create function public.folio_rotate(room uuid) returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.folio_owner(room) then raise exception 'Owner required'; end if;
  update public.folio_rooms set code=upper(left(replace(gen_random_uuid()::text,'-',''),12)) where id=room;
end $$;
alter policy tasks_read on public.folio_tasks using (public.folio_owner(room_id) or exists(
  select 1 from public.folio_members m where m.room_id=folio_tasks.room_id and m.student_id=auth.uid() and m.approved
));
alter table public.folio_tasks add column attempts smallint not null default 1 check(attempts between 1 and 10),
  add column reveal_at timestamptz check(isfinite(reveal_at) and reveal_at>=due_at);
alter table public.folio_work add column attempt smallint not null default 1;
create table public.folio_solutions (
  task_id uuid primary key references public.folio_tasks on delete cascade,
  solution text not null check(length(trim(solution)) between 1 and 3000),
  automatic boolean not null
);
create table public.folio_history (
  task_id uuid, student_id uuid, attempt smallint,
  submitted_at timestamptz not null, answer text not null, score smallint, feedback text,
  primary key(task_id,student_id,attempt),
  foreign key(task_id,student_id) references public.folio_work on delete cascade
);
alter table public.folio_history enable row level security;
alter table public.folio_solutions enable row level security;
revoke all on public.folio_history,public.folio_solutions from public,anon,authenticated;
grant select on public.folio_history,public.folio_solutions to authenticated;
create policy solution_read on public.folio_solutions for select to authenticated using(exists(
  select 1 from public.folio_tasks t where t.id=task_id and (public.folio_owner(t.room_id) or t.reveal_at<=now())
));
create policy history_read on public.folio_history for select to authenticated using(student_id=auth.uid() or exists(
  select 1 from public.folio_tasks t where t.id=task_id and public.folio_owner(t.room_id)
));

create function public.folio_assign(room uuid,question text,deadline timestamptz,tries integer,
  reveal timestamptz,solution text,automatic boolean) returns uuid language plpgsql security definer set search_path='' as $$
declare task uuid;
begin
  if not public.folio_owner(room) or deadline<=now() then raise exception 'Invalid assignment'; end if;
  if automatic and coalesce(trim(solution),'')='' then raise exception 'Answer required'; end if;
  insert into public.folio_tasks(room_id,prompt,due_at,attempts,reveal_at)
    values(room,question,deadline,tries,reveal) returning id into task;
  if coalesce(trim(solution),'')<>'' then
    insert into public.folio_solutions values(task,solution,automatic);
  end if;
  return task;
end $$;

-- One locked row per learner and task. Retrying cannot increase the attempt allowance.
revoke insert(task_id,answer) on public.folio_work from authenticated;
create function public.folio_submit(task uuid,response text) returns void language plpgsql security definer set search_path='' as $$
declare allowed integer; previous public.folio_work; grade smallint;
begin
  select t.attempts into allowed from public.folio_tasks t join public.folio_members m on t.room_id=m.room_id
    where t.id=task and t.due_at>now() and m.approved and m.student_id=auth.uid() for update of m;
  if allowed is null then raise exception 'Unavailable'; end if;
  select * into previous from public.folio_work where task_id=task and student_id=auth.uid() for update;
  if previous.attempt>=allowed then raise exception 'No more attempts'; end if;
  select case when lower(trim(response))=lower(trim(s.solution)) then 100 else 0 end into grade
    from public.folio_solutions s where s.task_id=task and s.automatic;
  if previous.attempt is null then
    insert into public.folio_work(task_id,student_id,answer,score) values(task,auth.uid(),response,grade);
  else
    insert into public.folio_history values(task,auth.uid(),previous.attempt,previous.submitted_at,previous.answer,previous.score,previous.feedback);
    update public.folio_work set answer=response,attempt=previous.attempt+1,submitted_at=now(),score=grade,feedback=null
      where task_id=task and student_id=auth.uid();
  end if;
end $$;
revoke all on function public.folio_rotate(uuid),public.folio_assign(uuid,text,timestamptz,integer,timestamptz,text,boolean),
  public.folio_submit(uuid,text) from public,anon;
grant execute on function public.folio_rotate(uuid),public.folio_assign(uuid,text,timestamptz,integer,timestamptz,text,boolean),
  public.folio_submit(uuid,text) to authenticated;
commit;

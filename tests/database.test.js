import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'

const alice = 'aaaaaaaa-aaaa-4000-8000-aaaaaaaaaaaa'
const bob = 'bbbbbbbb-bbbb-4000-8000-bbbbbbbbbbbb'
const login = id => "reset role; set role authenticated; set request.user_id = '" + id + "';"
async function setup() {
  const db = new PGlite()
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    grant usage on schema auth to authenticated;
    create table auth.users (id uuid primary key);
    insert into auth.users values ('${alice}'), ('${bob}');
    create function auth.uid() returns uuid language sql stable as
      $$ select current_setting('request.user_id',true)::uuid $$;
  `)
  await db.exec(await readFile('supabase/migrations/202612240001_accounts.sql','utf8'))
  await db.exec(await readFile('supabase/migrations/202612240002_tutor.sql','utf8'))
  await db.exec(await readFile('supabase/migrations/202612240003_classrooms.sql','utf8'))
  await db.exec(await readFile('supabase/migrations/202612250001_review.sql','utf8'))
  return db
}

test('classroom code, deadline, peer isolation, grade and answer permissions', async () => {
  const db = await setup()
  const peer = 'cccccccc-cccc-4000-8000-cccccccccccc'
  try {
    await db.exec(`insert into auth.users values ('${peer}');
      insert into folio_profiles(id,display_name,role) values ('${alice}','A','teacher'),('${bob}','B','student'),('${peer}','C','student')`)
    await db.exec(login(alice))
    const [room] = (await db.query("insert into folio_rooms(title) values('English') returning *")).rows
    const [task] = (await db.query("insert into folio_tasks(room_id,prompt,due_at) values ($1,'Write a story',now()+interval '1 day') returning *",[room.id])).rows
    await db.exec(login(bob))
    await assert.rejects(db.exec("insert into folio_rooms(title) values('No')"))
    await assert.rejects(db.exec("select folio_join('bad')"))
    assert.equal((await db.query('select * from folio_tasks')).rows.length,0)
    await db.query('select folio_join($1)',[room.code])
    assert.equal((await db.query('select code from folio_rooms')).rows.length,0)
    const submit = () => db.query("select folio_submit($1,'My answer')",[task.id])
    await assert.rejects(submit())
    await assert.rejects(db.query('select folio_rotate($1)',[room.id]))
    await db.exec(login(alice))
    await db.query('select folio_rotate($1)',[room.id])
    const newCode=(await db.query('select code from folio_rooms')).rows[0].code
    assert.notEqual(room.code,newCode)
    await db.exec('update folio_members set approved=true')
    const task2=(await db.query("select folio_assign($1,'Verb?',now()+interval '1 day',2,now()+interval '2 days','went',true) as id",[room.id])).rows[0].id
    await db.exec(login(bob))
    assert.equal((await db.query('select * from folio_solutions')).rows.length,0)
    await db.query("select folio_submit($1,'go')",[task2])
    await db.query("select folio_submit($1,' Went ')",[task2])
    await assert.rejects(db.query("select folio_submit($1,'went')",[task2]))
    assert.equal((await db.query('select score from folio_history')).rows[0].score,0)
    assert.equal((await db.query('select score from folio_work')).rows[0].score,100)
    await assert.rejects(db.query("insert into folio_work(task_id,answer) values ($1,'My answer')",[task.id]))
    await submit()
    await assert.rejects(submit())
    assert.equal((await db.query('update folio_work set score=100 returning *')).rows.length,0)
    await db.exec(login(alice))
    await db.exec("update folio_work set score=70, feedback='Review verbs'")
    await assert.rejects(db.exec("update folio_work set answer='Changed'"))
    await db.exec(login(bob))
    assert.equal((await db.query('select score from folio_work')).rows[0].score,70)
    await db.exec("reset role; update folio_tasks set due_at=now()-interval '1 day'")
    await db.exec(login(peer))
    await assert.rejects(db.query('select folio_join($1)',[room.code]))
    await db.query('select folio_join($1)',[newCode])
    await db.exec(login(alice))
    await db.exec('update folio_members set approved=true')
    await db.exec(login(peer))
    assert.equal((await db.query('select * from folio_history')).rows.length,0)
    await assert.rejects(submit())
    assert.equal((await db.query('select * from folio_work')).rows.length,0)
    assert.equal((await db.query('select * from folio_members')).rows.length,1)
  } finally { await db.close() }
})

test('Postgres RLS isolates student data, restricts role changes and cascades only self deletion', async () => {
  const db = await setup()
  try {
    await db.exec(login(alice))
    const quota = (await db.query('select folio_tutor_turn() as ok from generate_series(1,21)')).rows
    assert.equal(quota.filter(r=>r.ok).length,20)
    await db.exec(`insert into folio_profiles(display_name) values ('A');
      insert into folio_progress(payload) values ('{"format":"folio-backup","data":{}}');`)
    await assert.rejects(db.exec("update folio_profiles set role = 'admin'"))
    await db.exec(login(bob))
    assert.equal((await db.query('select * from folio_progress')).rows.length,0)
    assert.equal((await db.query("update folio_profiles set display_name='B' returning id")).rows.length,0)
    await assert.rejects(db.exec("select folio_delete_me('no')"))
    await db.exec("select folio_delete_me('DELETE'); reset role;")
    assert.deepEqual((await db.query('select id from auth.users')).rows,[{id:alice}])
    assert.deepEqual((await db.query('select id from folio_progress')).rows,[{id:alice}])
  } finally { await db.close() }
})

// เรียกจากโฟลเดอร์โปรเจกต์ด้วย node --test tests/practice.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { randomUUID } = require('node:crypto');

function openApp(saved = new Map(), hash = '') {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      elements.set(id, {
        classList: { toggle() {} }, setAttribute() {},
        close() { this.open = false; }, showModal() { this.open = true; }
      });
    }
    return elements.get(id);
  }
  const context = vm.createContext({
    crypto: { randomUUID }, location: { hash },
    document: { querySelector: element, documentElement: element('root'), addEventListener() {} },
    window: { addEventListener() {}, scrollTo() {} },
    localStorage: { getItem: k => saved.get(k) ?? null, setItem: (k,v) => saved.set(k,v) },
    setInterval() {}, setTimeout() {}, clearTimeout() {}
  });
  const run = code => vm.runInContext(code, context);
  for (const file of ['questions.js','app.js']) run(readFileSync(join(__dirname,'..',file),'utf8'));
  return { run, saved, element };
}

test('the question bank has unique IDs, valid keys and playable written sets', () => {
  const { run } = openApp();
  assert.equal(run('data.questions.length'),54);
  assert.equal(run('new Set(data.questions.map(q=>q.id)).size'),54);
  assert.equal(run('new Set(data.questions.map(q=>q.level)).size'),6);
  assert.equal(run('data.sets.length'),9);
  assert.ok(run("data.sets.every(s=>s.ids.every(id=>data.questions.some(q=>q.id===id&&q.skill!=='Listening')))"));
  assert.ok(run("data.questions.every(q=>q.key.length && (q.type==='fill'||q.key.every(v=>q.options.includes(v))))"));
});

test('single choice, multiple choice and fill-in scoring', () => {
  const { run } = openApp();
  assert.ok(run("isCorrect({type:'single',key:['cat']},'cat')"));
  assert.ok(run("isCorrect({type:'multiple',key:['A','C']},['C','A'])"));
  assert.ok(!run("isCorrect({type:'multiple',key:['A','C']},['C'])"));
  assert.ok(!run("isCorrect({type:'single',key:['cat']},'')"));
  assert.ok(run("isCorrect({type:'fill',key:['a bicycle','a bike']},'  A   BIKE ')"));
});

test('resume preserves the deadline, order, flag and answer, then produces one result', () => {
  const first = openApp();
  first.run("begin(data.sets[0].id);session.active.flags[session.active.items[0].id]=true;answer(session.active.items[0].type==='fill'?session.active.items[0].key[0]:session.active.items[0].key)");
  const second = openApp(first.saved,'#exam');
  assert.equal(second.run('JSON.stringify(session.active)'),first.run('JSON.stringify(session.active)'));
  second.run('finish();finish()');
  assert.equal(second.run('session.results.length'),1);
  assert.equal(second.run('session.results[0].score'),1);
  assert.equal(second.run('session.active'),null);
});

test('an expired attempt on reopening is graded and attempt cap blocks another start', () => {
  const first = openApp();
  first.run('data.sets[0].limit=1;persistCatalog();begin(data.sets[0].id);session.active.deadline=Date.now()-1000;saveSession()');
  const second = openApp(first.saved,'#exam');
  assert.ok(second.run('session.results[0].timedOut'));
  assert.equal(second.run('session.results[0].score'),0);
  second.run('begin(data.sets[0].id)');
  assert.equal(second.run('session.active'),null);
});

test('editing the bank does not change an active test snapshot', () => {
  const { run } = openApp();
  run('begin(data.sets[0].id); const original=session.active.items[0]; data.questions.find(q=>q.id===original.id).prompt="New wording"');
  assert.ok(run('original.prompt!=="New wording"'));
});

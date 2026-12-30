import test from 'node:test'
import assert from 'node:assert/strict'
import { createPractice } from '../src/core/practice.js'
import { blankNote, noteTags, removeFromTrash, updateNotebook, visibleNotes } from '../src/features/notes/notebook.js'

const draft = blankNote('first')
const first = { ...draft, title: 'Past tense', body: 'เมื่อวานนี้', tags: '#A2, Verbs #A2',
  tasks: [{ id: 'task', text: 'Read ຕົວຢ່າງ', done: true }], color: 2, pinned: true }
const second = { ...blankNote('second'), title: 'Present tense' }

test('only content creates a new note and edits keep its ID even when cleared', () => {
  const empty = []
  assert.equal(updateNotebook(empty, { ...draft, pinned: true, body: '  ', color: 1 }), empty)
  assert.equal(updateNotebook(empty, { ...draft, tasks: [{ text: '  ' }] }), empty)
  const notes = updateNotebook(empty, { ...draft, tasks: first.tasks }, 10)
  assert.equal(notes.length, 1)
  assert.deepEqual(updateNotebook(notes, first, 20), [{ ...first, updatedAt: 20 }])
  assert.deepEqual(updateNotebook(notes, draft, 30), [{ ...draft, updatedAt: 30 }])
})

test('multi-term search matches title, body, tags and tasks across scripts', () => {
  const notes = [first, second]
  assert.deepEqual(noteTags(first.tags), ['A2', 'Verbs'])
  assert.deepEqual(visibleNotes(notes, 'all', ' pAsT  เมื่อวาน #verbs ຕົວຢ່າງ '), [first])
  assert.deepEqual(visibleNotes(notes, 'all', 'tense missing'), [])
  assert.deepEqual(visibleNotes(notes, 'pinned', 'tense'), [first])
})

test('pins come first, then recent edits, without mutating the saved order', () => {
  let notes = updateNotebook([], first, 10)
  notes = updateNotebook(notes, second, 20)
  notes = updateNotebook(notes, { ...blankNote('third'), body: 'Example' }, 30)
  assert.deepEqual(visibleNotes(notes, 'all', '').map(n => n.id), ['first', 'third', 'second'])
  assert.equal(notes[0].id, 'third')
})

test('trash hides pinned notes, supports restoring, and guards permanent removal', () => {
  const deleted = { ...first, trashed: true }
  const notes = updateNotebook([first, second], deleted, 20)
  assert.deepEqual(visibleNotes(notes, 'all', ''), [second])
  assert.deepEqual(visibleNotes(notes, 'pinned', ''), [])
  assert.equal(visibleNotes(notes, 'trash', '#a2')[0].id, first.id)
  assert.deepEqual(removeFromTrash(notes, second.id), notes)
  assert.deepEqual(removeFromTrash(notes, first.id), [second])
  const restored = updateNotebook(notes, { ...notes[0], trashed: false }, 30)
  assert.deepEqual(visibleNotes(restored, 'pinned', ''), [{ ...first, updatedAt: 30 }])
})

test('lesson notes survive reload separately from reading drafts and language settings', () => {
  const map = new Map()
  const storage = { getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) }
  const app = createPractice(storage)
  app.state.drafts = { intro: 'Writing practice' }
  app.save('drafts')
  app.state.notes = updateNotebook(app.state.notes, { ...first, lessonId: 'intro' })
  app.save('notes')
  const { state } = createPractice(storage)
  assert.deepEqual(state.notes, app.state.notes)
  assert.deepEqual(state.drafts, app.state.drafts)
  assert.equal(state.notesLang, 'auto')
})

test('write failures set the device warning and retain the in-memory note', () => {
  const app = createPractice({ getItem: () => null, setItem() { throw Error('quota') } })
  app.state.notes = updateNotebook([], first)
  app.save('notes')
  assert.ok(app.state.storageIssue)
  assert.equal(app.state.notes[0].body, first.body)
})

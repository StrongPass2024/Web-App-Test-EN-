import test from 'node:test'
import assert from 'node:assert/strict'
import {syncQueue} from '../src/core/cloud.js'

test('offline edits are queued and retried, changes during upload get another write', async () => {
  let calls = 0
  const status = []
  const q = syncQueue(async () => {
    calls++
    if (calls === 1) throw Error('offline')
    if (calls === 2) q.change()
  }, s => status.push(s))
  q.change()
  await q.flush()
  assert.ok(q.busy())
  assert.equal(status.at(-1),'error')
  await q.flush()
  assert.equal(calls,3)
  assert.equal(q.busy(),false)
  assert.equal(status.at(-1),'saved')
  q.close()
})

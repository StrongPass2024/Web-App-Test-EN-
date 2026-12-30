import test from 'node:test'
import assert from 'node:assert/strict'
import { workbook,reportRows } from '../src/features/progress/reports.js'
test('Excel XML respects room filters, treats formula-like names as text and escapes markup',()=>{
  const rows = reportRows({id:1},[{room_id:1,nickname:'=1+1',student_id:2},{room_id:2,nickname:'other'}],
    [{id:3,room_id:1,prompt:'<script>'}],[{task_id:3,student_id:2,score:0}])
  assert.equal(rows.length,2)
  const doc = workbook(rows)
  assert.match(doc,/String">=1\+1/)
  assert.match(doc,/Number">0/)
  assert.doesNotMatch(doc,/other|<script>/)
})

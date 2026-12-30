export function reportRows(room, members, tasks, work) {
  const roster = members.filter(m => m.room_id === room.id)
  return [['Student','Assignment','Due','Submitted','Score / 100','Feedback'],
    ...tasks.filter(t => t.room_id === room.id).flatMap(t => roster.map(m => {
      const w = work.find(w => w.student_id === m.student_id && w.task_id === t.id)
      return [m.nickname,t.prompt,t.due_at,w?.submitted_at,w?.score,w?.feedback]
    }))]
}

function escape(value) {
  return String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')
    .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}
export function workbook(rows) {
  const data = rows.map(row => '<Row>' + row.map(v =>
    '<Cell><Data ss:Type="' + (typeof v === 'number' ? 'Number' : 'String') + '">' + escape(v) + '</Data></Cell>').join('') + '</Row>').join('')
  return '<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?>' +
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
    '<Worksheet ss:Name="Folio"><Table>' + data + '</Table></Worksheet></Workbook>'
}

export function excel(rows) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([workbook(rows)],{type:'application/vnd.ms-excel'}))
  a.download = 'folio-report.xml'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href),10000)
}
export function printReport(title,rows) {
  const frame = document.createElement('iframe')
  frame.style.cssText = 'position:fixed;width:1px;height:1px;bottom:0;right:0;border:0'
  document.body.appendChild(frame)
  const doc = frame.contentDocument
  doc.title = title
  const theme = getComputedStyle(document.documentElement)
  doc.body.style.fontFamily = theme.getPropertyValue('--font')
  doc.body.style.lineHeight = '1.65'
  doc.body.appendChild(doc.createElement('h1')).textContent = title
  const table = doc.createElement('table')
  table.style.cssText = 'width:100%;border-collapse:collapse;overflow-wrap:anywhere'
  for (const row of rows) {
    const tr = table.insertRow()
    for (const value of row) {
      const cell = tr.insertCell()
      cell.textContent = String(value ?? '')
      cell.style.cssText = 'border:1px solid ' + theme.getPropertyValue('--border') + ';padding:6px'
    }
  }
  doc.body.appendChild(table)
  frame.contentWindow.onafterprint = () => frame.remove()
  frame.contentWindow.print()
}

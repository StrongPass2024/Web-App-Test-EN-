export function blankNote(id, lesson) {
  return {
    id, title: '', body: '', tags: '', tasks: [], color: 0,
    pinned: false, trashed: false, lessonId: lesson?.id ?? null,
  }
}

export function hasContent(note) {
  return Boolean(note.title.trim() || note.body.trim() || note.tags.trim() ||
    note.tasks.some(task => task.text.trim()))
}

export function noteTags(text) {
  return [...new Set(text.split(/[\s,#]+/).filter(Boolean))]
}

export function visibleNotes(notes, tab, query) {
  const terms = query.normalize().trim().toLowerCase().split(/\s+/).filter(Boolean)
  return notes.filter(note => {
    if (note.trashed !== (tab === 'trash') || (tab === 'pinned' && !note.pinned)) return false
    if (!terms.length) return true
    const tags = noteTags(note.tags).map(tag => '#' + tag)
    const text = [note.title, note.body, ...tags, ...note.tasks.map(task => task.text)]
      .join(' ').normalize().toLowerCase()
    return terms.every(term => text.includes(term))
  }).sort((a, b) => (tab !== 'trash' && Number(b.pinned) - Number(a.pinned)) ||
    b.updatedAt - a.updatedAt)
}

// Keep a blank draft in the editor only. Clearing a saved note must never delete it.
export function updateNotebook(notes, note, now = Date.now()) {
  const index = notes.findIndex(item => item.id === note.id)
  if (index < 0 && !hasContent(note)) return notes
  const saved = { ...note, updatedAt: now }
  if (index < 0) return [saved, ...notes]
  return notes.map((item, i) => i === index ? saved : item)
}

export function removeFromTrash(notes, id) {
  return notes.filter(note => note.id !== id || !note.trashed)
}

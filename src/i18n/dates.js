const laoShortMonths = [
  'ມ.ກ.', 'ກ.ພ.', 'ມ.ນ.', 'ມ.ສ.', 'ພ.ພ.', 'ມ.ຖ.',
  'ກ.ລ.', 'ສ.ຫ.', 'ກ.ຍ.', 'ຕ.ລ.', 'ພ.ຈ.', 'ທ.ວ.',
]

// Study days are calendar dates encoded at UTC midnight. Actual events use local time.
export function shortDate(at, lang, { utc = false, year = true } = {}) {
  const date = new Date(at)
  if (!Number.isFinite(date.getTime())) return '—'
  if (lang === 'lo') {
    const day = utc ? date.getUTCDate() : date.getDate()
    const month = utc ? date.getUTCMonth() : date.getMonth()
    return day + ' ' + laoShortMonths[month] + (year ? ' ' + (utc ? date.getUTCFullYear() : date.getFullYear()) : '')
  }
  return new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-GB', {
    calendar: 'gregory', day: 'numeric', month: 'short',
    year: year ? 'numeric' : undefined, timeZone: utc ? 'UTC' : undefined,
  }).format(date)
}

export function dateTime(at, lang) {
  const date = new Date(at)
  if (!Number.isFinite(date.getTime())) return '—'
  return shortDate(date, lang) + ' · ' + date.toLocaleTimeString(lang, { hour12: false })
}

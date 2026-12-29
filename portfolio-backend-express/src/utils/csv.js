/** "a, b,,c" → ['a','b','c'] */
export function toList(csv) {
  if (!csv) return []
  return String(csv)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

/** Nettoie une liste CSV : espaces retirés, éléments vides supprimés. */
export function normalizeCsv(value) {
  return toList(Array.isArray(value) ? value.join(',') : value).join(',')
}

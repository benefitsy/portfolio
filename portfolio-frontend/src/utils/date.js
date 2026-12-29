const parse = (iso) => (iso ? new Date(`${iso}T00:00:00`) : null) // date locale : pas de décalage de fuseau
const fmt = (date, withYear) =>
  date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', ...(withYear ? { year: 'numeric' } : {}) })

/** "2024-06-18","2024-08-18" → "18 juin – 18 août 2024" ; sans fin → "Depuis le 18 juin 2024". */
export function formatRange(start, end) {
  const s = parse(start)
  const e = parse(end)
  if (s && e) {
    const sameYear = s.getFullYear() === e.getFullYear()
    return `${fmt(s, !sameYear)} – ${fmt(e, true)}`
  }
  if (s) return `Depuis le ${fmt(s, true)}`
  if (e) return `Jusqu’au ${fmt(e, true)}`
  return ''
}

export const formatDateTime = (iso) =>
  iso
    ? `${new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })} à ${new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
    : ''

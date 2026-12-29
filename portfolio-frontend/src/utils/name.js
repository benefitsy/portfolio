const isFamilyWord = (w) => w.length > 1 && w === w.toUpperCase() && w !== w.toLowerCase()
const capitalize = (s) => s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase())

/**
 * "RANDRIANTINA Benefitsy Andréo" → { family, given, shortName, initials }
 * Convention malgache/française : le nom de famille est écrit en capitales.
 */
export function splitName(fullName = '') {
  const words = String(fullName).trim().split(/\s+/).filter(Boolean)
  const familyWords = words.filter(isFamilyWord)
  const givenWords = words.filter((w) => !isFamilyWord(w))

  const family = familyWords.join(' ')
  const given = givenWords.join(' ')
  const lastGiven = givenWords[givenWords.length - 1] || ''
  const shortName = [lastGiven, capitalize(family)].filter(Boolean).join(' ') || words.join(' ')

  const first = (family || words[0] || '').charAt(0)
  const second = (lastGiven || words[words.length - 1] || '').charAt(0)
  return { family, given, shortName, initials: (first + second).toUpperCase() }
}

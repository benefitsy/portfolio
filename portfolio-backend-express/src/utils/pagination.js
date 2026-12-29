/** Lit page/size depuis la query string (page à partir de 0, comme l'ancienne API). */
export function parsePaging(queryParams, { defaultSize = 10, maxSize = 50 } = {}) {
  const page = Math.max(0, parseInt(queryParams.page, 10) || 0)
  const size = Math.min(maxSize, Math.max(1, parseInt(queryParams.size, 10) || defaultSize))
  return { page, size, offset: page * size }
}

/** Enveloppe de pagination (même forme que Spring Data `Page`). */
export function toPage(content, total, { page, size }) {
  const totalPages = Math.ceil(total / size)
  return {
    content,
    totalElements: total,
    totalPages,
    number: page,
    size,
    numberOfElements: content.length,
    first: page === 0,
    last: page >= totalPages - 1,
    empty: content.length === 0
  }
}

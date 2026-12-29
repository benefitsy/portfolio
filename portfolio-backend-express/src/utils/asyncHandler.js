/** Transmet les erreurs des handlers async à Express (Express 4 ne le fait pas seul). */
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

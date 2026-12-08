export function normalizeFacultyName(name) {
  return name.replace(/\./g, ' ').replace(/\s+/g, ' ').trim()
}

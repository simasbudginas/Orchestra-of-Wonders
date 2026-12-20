import { read, save, type Lang } from '../save'

export type PersonalBest = { score: number; level?: number; at: string }
export type RecordBook = Record<string, PersonalBest>
const validKey = (key: string) => /^[a-z][a-z0-9.-]{0,63}$/.test(key) && !Object.hasOwn(Object.prototype, key)
const positive = (n: unknown) => typeof n === 'number' && Number.isSafeInteger(n) && n > 0

export function validBest(value: unknown): value is PersonalBest {
  const best = value as PersonalBest | null
  return (
    !!best &&
    positive(best.score) &&
    (best.level === undefined || positive(best.level)) &&
    typeof best.at === 'string' &&
    best.at.length === 24 &&
    Number.isFinite(Date.parse(best.at)) &&
    new Date(best.at).toISOString() === best.at
  )
}

export function recordsFor(id: string): RecordBook {
  return Object.fromEntries(
    Object.entries(read<RecordBook>('records.' + id, {})).filter(
      ([key, value]) => validKey(key) && validBest(value),
    ),
  )
}

export function readBest(id: string, key: string): PersonalBest | undefined {
  if (!id || !validKey(key)) return
  const best = read<RecordBook>('records.' + id, {})[key]
  return validBest(best) ? best : undefined
}

// A tie preserves the first time a player reached the score. Dates represent
// actual plays, never the date an older profile was upgraded or imported.
export function recordBest(id: string, key: string, score: number, level?: number) {
  if (!id || !validKey(key) || !positive(score)) return false
  const book = recordsFor(id)
  if (score <= (book[key]?.score ?? 0)) return false
  book[key] = { score, at: new Date().toISOString(), ...(positive(level) ? { level } : {}) }
  save('records.' + id, book)
  return readBest(id, key)?.score === score
}

export function formatDate(at: string, lang: Lang) {
  return new Date(at).toLocaleDateString(lang ? 'en-GB' : 'lt-LT', { dateStyle: 'short' })
}

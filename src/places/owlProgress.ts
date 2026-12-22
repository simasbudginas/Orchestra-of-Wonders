// Stable card IDs survive newly added packs, shuffled options and language changes.
export type OwlLevel = 0 | 1 | 2
export type OwlProgress = { level: OwlLevel; seen: string[]; orchestra?: boolean; discoveries?: boolean }

export function sanitizeOwl(value: unknown): OwlProgress {
  const prior = value as Partial<OwlProgress> | null
  const level = prior?.level === 1 || prior?.level === 2 ? prior.level : 0
  const keys = Array.isArray(prior?.seen)
    ? prior.seen.filter(
        (key) => typeof key === 'string' && /^[a-z0-9-]+:[a-z0-9-]{1,70}$/.test(key) && key.length <= 120,
      )
    : []
  return {
    level,
    seen: [...new Set(keys)].slice(-4096),
    ...(prior?.orchestra === true && { orchestra: true }),
    ...(prior?.orchestra !== true && prior?.discoveries === true && { discoveries: true }),
  }
}

export function remember(progress: OwlProgress, key: string): OwlProgress {
  return { ...progress, seen: [...progress.seen.filter((id) => id !== key), key].slice(-4096) }
}

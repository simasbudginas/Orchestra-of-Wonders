// Retain the localized tuple interface used by legacy players. Work titles
// are proper names, whereas descriptions and listening prompts are localized.
export function workTitle(name: string): [string, string] {
  return [name, name]
}

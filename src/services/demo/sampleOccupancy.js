const TAKEN_PERCENT = 45

/** Makes some chairs look taken in the demo. The same slot always gives the same answer. */
export function isSampleTaken(startsAt, chairNumber) {
  let hash = 2166136261
  for (const character of `${chairNumber}/${startsAt}`) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619)
  }
  hash ^= hash >>> 15
  return (hash >>> 0) % 100 < TAKEN_PERCENT
}

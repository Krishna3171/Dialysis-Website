/** Keeps one JSON value in a Storage object such as localStorage. */
export function createStore(storage, name, initialValue) {
  const key = `renolife-demo-${name}`

  return {
    read() {
      try {
        return JSON.parse(storage.getItem(key)) ?? initialValue
      } catch {
        // Unreadable demo data is safe to discard.
        return initialValue
      }
    },
    write(value) {
      storage.setItem(key, JSON.stringify(value))
    },
  }
}

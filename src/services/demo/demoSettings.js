import { createStore } from './createStore.js'

const DEFAULT_SETTINGS = {
  opensAt: '09:00',
  closesAt: '18:00',
  sessionMinutes: 180,
  gapMinutes: 0,
  openWeekdays: [1, 2, 3, 4, 5, 6],
  chairCount: 4,
  priceInr: 2000,
  bookingWindowDays: 14,
  maxOpenBookings: 6,
  // Not a real UPI address, so nobody can pay it by mistake.
  upiId: 'demo@example',
  upiPayeeName: 'RenoLife demo',
  closures: [],
}

export function createDemoSettings({ storage, wait }) {
  const savedStore = createStore(storage, 'settings', {})
  // Settings saved by an older demo may lack newer ones.
  const store = { ...savedStore, read: () => ({ ...DEFAULT_SETTINGS, ...savedStore.read() }) }
  const update = (changes) => store.write({ ...store.read(), ...changes })

  return {
    read: store.read,

    async getSettings() {
      await wait()
      return store.read()
    },

    async saveSettings(settings) {
      await wait()
      update(settings)
    },

    async addClosure(dateKey) {
      await wait()
      update({ closures: [...new Set([...store.read().closures, dateKey])].sort() })
    },

    async removeClosure(dateKey) {
      await wait()
      update({ closures: store.read().closures.filter((closure) => closure !== dateKey) })
    },
  }
}

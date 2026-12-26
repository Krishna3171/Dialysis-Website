import { createStore } from './createStore.js'
import { createDemoAuth } from './demoAuth.js'
import { createDemoBookings } from './demoBookings.js'
import { createDemoPayments } from './demoPayments.js'
import { createDemoSettings } from './demoSettings.js'

export function createDemoBackend({ storage, getNow = Date.now, delayMs = 250 }) {
  const wait = () => new Promise((resolve) => setTimeout(resolve, delayMs))

  const authService = createDemoAuth({ store: createStore(storage, 'user', null), wait })
  const settingsService = createDemoSettings({ storage, wait })

  return {
    authService,
    settingsService,
    paymentService: createDemoPayments({ wait }),
    bookingService: createDemoBookings({
      store: createStore(storage, 'appointments', []),
      getUser: authService.getUser,
      readSettings: settingsService.read,
      getNow,
      wait,
    }),
  }
}

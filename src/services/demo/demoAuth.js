import { AppError, ERROR_CODE } from '../AppError.js'

const DEMO_CODE = '123456'

/** Pretend sign-in: any email works with the demo code, and everyone counts as staff. */
export function createDemoAuth({ store, wait }) {
  const listeners = new Set()

  function setUser(user) {
    store.write(user)
    listeners.forEach((listener) => listener(user))
  }

  return {
    demoCode: DEMO_CODE,
    getUser: store.read,

    /** Calls the listener now and on every change. Returns a function that stops it. */
    subscribe(listener) {
      listeners.add(listener)
      listener(store.read())
      return () => listeners.delete(listener)
    },

    requestCode: wait,

    async verifyCode(email, code) {
      await wait()
      if (code !== DEMO_CODE) throw new AppError(ERROR_CODE.WRONG_CODE)
      setUser({ id: email.toLowerCase(), email, isStaff: true })
    },

    async signOut() {
      setUser(null)
    },
  }
}

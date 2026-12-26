import { unwrap } from './unwrap.js'

export function createSupabaseAuth(client) {
  async function loadUser({ id, email }) {
    try {
      const staffRecord = await unwrap(client.from('staff').select('user_id').maybeSingle())
      return { id, email, isStaff: Boolean(staffRecord) }
    } catch {
      // Signed in, but staff status is unknown. The database still guards staff actions.
      return { id, email, isStaff: false }
    }
  }

  return {
    demoCode: null,

    /** Calls the listener with the current user and on every change. Returns a function that stops it. */
    subscribe(listener) {
      let currentId

      const { data } = client.auth.onAuthStateChange((_event, session) => {
        const nextId = session?.user.id ?? null
        // Supabase also reports token refreshes, which change nothing on screen.
        if (nextId === currentId) return
        currentId = nextId

        if (!nextId) {
          listener(null)
          return
        }

        // Supabase calls made directly inside this callback can lock up, so start them after it.
        setTimeout(async () => {
          const user = await loadUser(session.user)
          if (currentId === nextId) listener(user)
        }, 0)
      })

      return () => {
        currentId = undefined
        data.subscription.unsubscribe()
      }
    },

    requestCode: (email) => unwrap(client.auth.signInWithOtp({ email })),

    verifyCode: (email, code) => unwrap(client.auth.verifyOtp({ email, token: code, type: 'email' })),

    signOut: async () => {
      const { error } = await client.auth.signOut({ scope: 'local' })
      if (error) console.error(error)
    },
  }
}

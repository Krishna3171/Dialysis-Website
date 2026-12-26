import { createDemoBackend } from './demo/createDemoBackend.js'
import { createSupabaseBackend } from './supabase/createSupabaseBackend.js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/** Without Supabase details the site runs on sample data kept in this browser. */
export const isDemo = !url || !publishableKey

/** The only services the screens use. Both backends offer the same functions. */
export const { authService, bookingService, settingsService, paymentService } = isDemo
  ? createDemoBackend({ storage: window.localStorage })
  : createSupabaseBackend({ url, publishableKey })

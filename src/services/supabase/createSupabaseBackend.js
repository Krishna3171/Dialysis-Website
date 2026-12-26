import { createClient } from '@supabase/supabase-js'
import { createSupabaseAuth } from './supabaseAuth.js'
import { createSupabaseBookings } from './supabaseBookings.js'
import { createSupabaseSettings } from './supabaseSettings.js'

export function createSupabaseBackend({ url, publishableKey }) {
  const client = createClient(url, publishableKey)

  return {
    authService: createSupabaseAuth(client),
    bookingService: createSupabaseBookings(client),
    settingsService: createSupabaseSettings(client),
    // Online payment comes in the next stage.
    paymentService: null,
  }
}

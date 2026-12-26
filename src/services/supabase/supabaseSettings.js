import { AppError, ERROR_CODE } from '../AppError.js'
import { toSettings, toSettingsRow } from './mappers.js'
import { unwrap } from './unwrap.js'

export function createSupabaseSettings(client) {
  return {
    async getSettings() {
      const [settingsRow, closureRows] = await Promise.all([
        unwrap(client.from('clinic_settings').select().single()),
        unwrap(client.from('closures').select().order('closed_on')),
      ])
      return toSettings(settingsRow, closureRows)
    },

    async saveSettings(settings) {
      const rows = await unwrap(
        client.from('clinic_settings').update(toSettingsRow(settings)).eq('id', true).select(),
      )
      // The database quietly skips rows that the person may not change.
      if (rows.length === 0) throw new AppError(ERROR_CODE.STAFF_ONLY)
    },

    addClosure: (dateKey) => unwrap(client.from('closures').insert({ closed_on: dateKey })),

    removeClosure: (dateKey) => unwrap(client.from('closures').delete().eq('closed_on', dateKey)),
  }
}

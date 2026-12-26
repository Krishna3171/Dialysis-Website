import { createClient } from '@supabase/supabase-js'

const respond = (status, body) => new Response(JSON.stringify(body), { status })

/** Turns "?status=eq.awaiting" into a where clause. Only equality is supported. */
function toWhere(searchParams) {
  const filters = [...searchParams].filter(([, value]) => value.startsWith('eq.'))
  return {
    clause: filters.map(([column], index) => ` and ${column}::text = $${index + 1}`).join(''),
    values: filters.map(([, value]) => value.slice(3)),
  }
}

/** Stands in for Supabase's web API: runs each request on the test database as the given person. */
function createFetch(queryAs, userId) {
  async function callFunction(name, args = {}) {
    const namedArgs = Object.keys(args)
      .map((arg, index) => `${arg} => $${index + 1}`)
      .join(', ')
    const rows = await queryAs(
      userId,
      `select to_json(result) as item from public.${name}(${namedArgs}) as result`,
      Object.values(args),
    )
    const items = rows.map(({ item }) => item)
    return name.startsWith('get_') ? items : items[0]
  }

  async function useTable(table, method, searchParams, body) {
    const { clause, values } = toWhere(searchParams)
    const columns = Object.keys(body ?? {})
    const record = `json_populate_record(null::public.${table}, $${values.length + 1}::json)`
    const statements = {
      GET: `select to_json(item) as item from public.${table} as item where true${clause}`,
      DELETE: `delete from public.${table} where true${clause}`,
      POST: `insert into public.${table} (${columns}) select ${columns} from ${record}`,
      PATCH: `update public.${table} as item set (${columns}) = (select ${columns} from ${record})
              where true${clause} returning to_json(item) as item`,
    }
    const params = body ? [...values, JSON.stringify(body)] : values
    return (await queryAs(userId, statements[method], params)).map(({ item }) => item)
  }

  return async (input, { method = 'GET', headers, body } = {}) => {
    const url = new URL(input)
    const [resource, functionName] = url.pathname.replace('/rest/v1/', '').split('/')
    const json = body ? JSON.parse(body) : undefined

    try {
      const result =
        resource === 'rpc'
          ? await callFunction(functionName, json)
          : await useTable(resource, method, url.searchParams, json)
      const wantsOne = new Headers(headers).get('Accept')?.includes('pgrst.object')
      return respond(200, wantsOne ? result[0] : result)
    } catch (error) {
      return respond(400, { message: error.message, code: error.code })
    }
  }
}

/** The real Supabase client, connected to the in-memory test database. */
export const createTestClient = (queryAs, userId) =>
  createClient('http://supabase.test', 'test-key', {
    accessToken: async () => null,
    global: { fetch: createFetch(queryAs, userId) },
  })

import { readdir, readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { btree_gist } from '@electric-sql/pglite/contrib/btree_gist'

const MIGRATIONS = new URL('../migrations/', import.meta.url)

// The parts of a Supabase project that the migrations rely on, including its
// habit of giving the API roles access to everything new in "public".
const SUPABASE_STUB = `
  create role anon nologin;
  create role authenticated nologin;
  create schema extensions;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema public, auth, extensions to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`

/** An in-memory Postgres with every migration applied. */
export async function createTestDatabase() {
  const db = await PGlite.create({ extensions: { btree_gist } })
  await db.exec(SUPABASE_STUB)

  const files = (await readdir(MIGRATIONS)).filter((name) => name.endsWith('.sql')).sort()
  for (const file of files) {
    await db.exec(await readFile(new URL(file, MIGRATIONS), 'utf8'))
  }

  /** Runs one query the way the Supabase API would for this person. */
  const queryAs = (userId, sql, params = []) =>
    db.transaction(async (tx) => {
      await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId ?? ''])
      await tx.exec(`set local role ${userId ? 'authenticated' : 'anon'}`)
      return (await tx.query(sql, params)).rows
    })

  return { db, queryAs }
}

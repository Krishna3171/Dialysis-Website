# RenoLife

Website and booking system for the RenoLife dialysis unit, built with React, Vite and Supabase.

**Without Supabase details the site runs as a demo:** slots are samples, no money is taken, and bookings are
saved only in the visitor's browser. To connect a real database, follow [supabase/README.md](supabase/README.md).
It is not ready for real patients until the last section there is done.

## Commands

- `npm run dev` starts the site locally
- `npm run demo` starts it on sample data, without touching the real database
- `npm test` runs all tests, including the database rules on an in-memory Postgres
- `npm run lint` checks the code
- `npm run build` makes a production build

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/content` | Clinic details, page text and photos |
| `src/pages` | One folder per page |
| `src/features` | Rules and components for booking, payment, sign-in and clinic settings |
| `src/services` | The demo and Supabase backends, chosen in `backend.js` |
| `src/components` | Shared layout and interface pieces |
| `src/styles` | Colours, type sizes and base styles |
| `supabase/migrations` | Database tables, booking rules and access rules |
| `supabase/tests` | Tests for the database and the code that calls it |

The demo and Supabase backends offer the same functions, so screens never need to know which one is in use.
The database enforces every booking rule itself. If you change a rule there, change the demo to match.

## Still to add

- **Phone number:** `src/content/clinic.js`
- **Photos:** put files in `public` and set `src` in `src/content/home.js`
- **Hours, sessions, chairs and price:** staff change these on the site, under `/clinic/settings`

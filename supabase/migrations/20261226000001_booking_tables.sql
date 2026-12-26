-- Tables for clinic settings, staff and bookings.

create extension if not exists btree_gist with schema extensions;

-- Helpers live here because the "public" schema is exposed through the API.
create schema private;

-- Six characters, leaving out 0, O, 1 and I so it is easy to read out loud.
create function private.new_reference()
returns text
language sql
volatile
set search_path = ''
as $$
  select 'RL-' || string_agg(
    substr('23456789ABCDEFGHJKLMNPQRSTUVWXYZ', get_byte(random_bytes.value, position) % 32 + 1, 1),
    ''
  )
  from (select decode(replace(gen_random_uuid()::text, '-', ''), 'hex') as value) as random_bytes
  cross join generate_series(0, 5) as position
$$;

-- One row that staff can edit. Sessions are worked out from it.
create table public.clinic_settings (
  id boolean primary key default true check (id),
  opens_at time not null default '09:00',
  closes_at time not null default '18:00',
  session_minutes integer not null default 180 check (session_minutes between 30 and 720),
  gap_minutes integer not null default 0 check (gap_minutes between 0 and 240),
  -- 0 is Sunday.
  open_weekdays integer[] not null default '{1,2,3,4,5,6}'
    check (open_weekdays <@ '{0,1,2,3,4,5,6}' and cardinality(open_weekdays) between 1 and 7),
  chair_count integer not null default 4 check (chair_count between 1 and 100),
  price_inr integer not null default 2000 check (price_inr between 0 and 1000000),
  booking_window_days integer not null default 14 check (booking_window_days between 1 and 60),
  -- Stops one account from reserving every chair.
  max_open_bookings integer not null default 6 check (max_open_bookings between 1 and 60),
  constraint session_fits_opening_hours
    check (closes_at - opens_at >= make_interval(mins => session_minutes))
);

insert into public.clinic_settings default values;

create table public.closures (
  closed_on date primary key
);

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default private.new_reference(),
  user_id uuid not null references auth.users (id) on delete restrict,
  chair_number integer not null check (chair_number > 0),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  price_inr integer not null check (price_inr >= 0),
  patient_name text not null check (char_length(btrim(patient_name)) between 1 and 100),
  patient_phone text not null check (patient_phone ~ '^[6-9][0-9]{9}$'),
  had_dialysis boolean not null,
  status text not null default 'awaiting' check (status in ('awaiting', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  -- The database itself refuses overlapping bookings for a chair, even if
  -- two people book at the same moment or the session length has changed.
  constraint chair_booked_once exclude using gist (
    chair_number with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status <> 'cancelled')
);

create index bookings_user_id_idx on public.bookings (user_id);
create index bookings_starts_at_idx on public.bookings (starts_at);

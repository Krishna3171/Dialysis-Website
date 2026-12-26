-- The booking rules. Every change to a booking goes through these functions.
-- Error messages are codes that the website turns into readable text.

create function private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()))
$$;

create function private.clinic_date(instant timestamptz)
returns date
language sql
stable
set search_path = ''
as $$
  select (instant at time zone 'Asia/Kolkata')::date
$$;

-- Every session the current settings produce between two dates.
create function private.sessions_between(first_day date, last_day date)
returns table (starts_at timestamptz, ends_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select session.starts_at, session.starts_at + make_interval(mins => settings.session_minutes)
  from public.clinic_settings as settings
  cross join generate_series(0, last_day - first_day) as day_offset
  cross join lateral (select first_day + day_offset as day) as calendar
  cross join lateral generate_series(
    0,
    (extract(epoch from settings.closes_at - settings.opens_at)::integer / 60 - settings.session_minutes)
      / (settings.session_minutes + settings.gap_minutes)
  ) as position
  cross join lateral (
    select (
      calendar.day + settings.opens_at
      + make_interval(mins => position * (settings.session_minutes + settings.gap_minutes))
    ) at time zone 'Asia/Kolkata' as starts_at
  ) as session
  where extract(dow from calendar.day)::integer = any (settings.open_weekdays)
    and not exists (select 1 from public.closures where closed_on = calendar.day)
$$;

-- Sessions that can still be booked, with their free chairs. Reveals nothing about patients.
create function public.get_availability()
returns table (starts_at timestamptz, ends_at timestamptz, free_chairs integer[])
language sql
stable
security definer
set search_path = ''
as $$
  select
    session.starts_at,
    session.ends_at,
    array(
      select chair
      from generate_series(1, settings.chair_count) as chair
      where not exists (
        select 1
        from public.bookings as booking
        where booking.status <> 'cancelled'
          and booking.chair_number = chair
          and tstzrange(booking.starts_at, booking.ends_at)
            && tstzrange(session.starts_at, session.ends_at)
      )
      order by chair
    )
  from public.clinic_settings as settings
  cross join lateral private.sessions_between(
    private.clinic_date(now()),
    private.clinic_date(now()) + settings.booking_window_days - 1
  ) as session
  where session.starts_at > now()
  order by session.starts_at
$$;

-- Returns when a free slot ends, or stops with "slot-unavailable".
create function private.require_free_slot(slot_starts_at timestamptz, slot_chair integer)
returns timestamptz
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  slot_ends_at timestamptz;
begin
  select session.ends_at into slot_ends_at
  from public.get_availability() as session
  where session.starts_at = slot_starts_at and slot_chair = any (session.free_chairs);

  if slot_ends_at is null then
    raise exception 'slot-unavailable';
  end if;

  return slot_ends_at;
end
$$;

create function public.create_booking(
  slot_starts_at timestamptz,
  slot_chair integer,
  patient_name text,
  patient_phone text,
  had_dialysis boolean
)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  settings public.clinic_settings;
  slot_ends_at timestamptz;
  booking public.bookings;
begin
  if current_user_id is null then
    raise exception 'not-signed-in';
  end if;

  -- One booking at a time for each account, so the limit below cannot be raced.
  perform pg_advisory_xact_lock(hashtextextended(current_user_id::text, 0));

  select * into settings from public.clinic_settings;

  if (
    select count(*) from public.bookings as existing
    where existing.user_id = current_user_id
      and existing.status <> 'cancelled'
      and existing.starts_at > now()
  ) >= settings.max_open_bookings then
    raise exception 'too-many-bookings';
  end if;

  slot_ends_at := private.require_free_slot(slot_starts_at, slot_chair);

  insert into public.bookings (
    user_id, chair_number, starts_at, ends_at, price_inr, patient_name, patient_phone, had_dialysis
  )
  values (
    current_user_id, slot_chair, slot_starts_at, slot_ends_at, settings.price_inr,
    btrim(create_booking.patient_name), create_booking.patient_phone, create_booking.had_dialysis
  )
  returning * into booking;

  return booking;
exception
  when exclusion_violation then
    raise exception 'slot-unavailable';
end
$$;

-- Finds a booking and locks it, so that two changes cannot overlap.
create function private.lock_active_booking(booking_reference text)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  booking public.bookings;
begin
  select * into booking
  from public.bookings
  where reference = booking_reference
    and (user_id = auth.uid() or private.is_staff())
  for update;

  if not found then
    raise exception 'not-found';
  end if;

  if booking.status = 'cancelled' then
    raise exception 'not-allowed';
  end if;

  return booking;
end
$$;

-- Free of charge. The clinic has to confirm the new time.
create function public.reschedule_booking(
  booking_reference text,
  slot_starts_at timestamptz,
  slot_chair integer
)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  booking public.bookings;
  slot_ends_at timestamptz;
begin
  booking := private.lock_active_booking(booking_reference);

  if booking.starts_at <= now() then
    raise exception 'not-allowed';
  end if;

  slot_ends_at := private.require_free_slot(slot_starts_at, slot_chair);

  update public.bookings
  set starts_at = slot_starts_at,
      ends_at = slot_ends_at,
      chair_number = slot_chair,
      status = 'awaiting',
      updated_at = now()
  where id = booking.id
  returning * into booking;

  return booking;
exception
  when exclusion_violation then
    raise exception 'slot-unavailable';
end
$$;

create function private.set_status_as_staff(booking_reference text, new_status text)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  booking public.bookings;
begin
  if not private.is_staff() then
    raise exception 'staff-only';
  end if;

  booking := private.lock_active_booking(booking_reference);

  update public.bookings
  set status = new_status, updated_at = now()
  where id = booking.id
  returning * into booking;

  return booking;
end
$$;

create function public.confirm_booking(booking_reference text)
returns public.bookings
language sql
security definer
set search_path = ''
as $$
  select * from private.set_status_as_staff(booking_reference, 'confirmed')
$$;

-- Staff only: patients have to speak to the clinic to cancel.
create function public.cancel_booking(booking_reference text)
returns public.bookings
language sql
security definer
set search_path = ''
as $$
  select * from private.set_status_as_staff(booking_reference, 'cancelled')
$$;

-- Bookings from today on. "fits_schedule" is false when a change to the
-- settings or closures means a booking no longer matches a session.
create function public.get_clinic_bookings()
returns table (booking public.bookings, fits_schedule boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_staff() then
    raise exception 'staff-only';
  end if;

  return query
  select
    item,
    item.chair_number <= settings.chair_count and exists (
      select 1
      from private.sessions_between(
        private.clinic_date(item.starts_at),
        private.clinic_date(item.starts_at)
      ) as session
      where session.starts_at = item.starts_at and session.ends_at = item.ends_at
    )
  from public.bookings as item
  cross join public.clinic_settings as settings
  where private.clinic_date(item.starts_at) >= private.clinic_date(now())
  order by item.starts_at, item.chair_number;
end
$$;

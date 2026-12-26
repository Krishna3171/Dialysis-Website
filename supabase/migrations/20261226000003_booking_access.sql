-- Who can do what. Start from no access, then allow only what the website needs.

alter table public.clinic_settings enable row level security;
alter table public.closures enable row level security;
alter table public.staff enable row level security;
alter table public.bookings enable row level security;

revoke all on public.clinic_settings, public.closures, public.staff, public.bookings
  from public, anon, authenticated;

-- Anyone can read the settings. Only staff can change them.
grant select on public.clinic_settings, public.closures to anon, authenticated;
grant update on public.clinic_settings to authenticated;
grant insert, delete on public.closures to authenticated;

create policy "Anyone can read settings" on public.clinic_settings
  for select to anon, authenticated using (true);

create policy "Staff can change settings" on public.clinic_settings
  for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));

create policy "Anyone can read closures" on public.closures
  for select to anon, authenticated using (true);

create policy "Staff can add closures" on public.closures
  for insert to authenticated with check ((select private.is_staff()));

create policy "Staff can remove closures" on public.closures
  for delete to authenticated using ((select private.is_staff()));

-- People can check whether they are staff, but cannot see or change the list.
grant select on public.staff to authenticated;

create policy "People can see their own staff record" on public.staff
  for select to authenticated using (user_id = (select auth.uid()));

-- Patients can read their own bookings. Changes go through the functions below.
grant select on public.bookings to authenticated;

create policy "Patients can read their own bookings" on public.bookings
  for select to authenticated using (user_id = (select auth.uid()));

-- Postgres lets everyone run new functions by default, so take that away first.
revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function
  public.get_availability(),
  public.create_booking(timestamptz, integer, text, text, boolean),
  public.reschedule_booking(text, timestamptz, integer),
  public.confirm_booking(text),
  public.cancel_booking(text),
  public.get_clinic_bookings()
from public, anon, authenticated;

grant usage on schema private to authenticated;
grant execute on function private.is_staff() to authenticated;

grant execute on function public.get_availability() to anon, authenticated;
grant execute on function
  public.create_booking(timestamptz, integer, text, text, boolean),
  public.reschedule_booking(text, timestamptz, integer),
  public.confirm_booking(text),
  public.cancel_booking(text),
  public.get_clinic_bookings()
to authenticated;

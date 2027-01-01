-- Payment by UPI QR code. The bank does not tell the website about payments, so
-- patients enter their UPI reference number and staff check it in the clinic's account.

alter table public.clinic_settings
  add column upi_id text not null default ''
    check (upi_id = '' or upi_id ~ '^[A-Za-z0-9._-]{2,100}@[A-Za-z][A-Za-z0-9]{1,49}$'),
  add column upi_payee_name text not null default ''
    check (char_length(upi_payee_name) <= 50),
  add constraint upi_payee_is_named check (upi_id = '' or btrim(upi_payee_name) <> '');

alter table public.bookings
  add column payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'submitted', 'received', 'refunded')),
  add column payment_reference text
    check (payment_reference ~ '^[0-9]{12}$'),
  add constraint submitted_payment_has_reference
    check (payment_status <> 'submitted' or payment_reference is not null);

-- One payment cannot be used for two bookings.
create unique index bookings_payment_reference_idx on public.bookings (payment_reference);

-- Patients can correct the number until staff have checked it.
create function public.submit_payment(booking_reference text, upi_reference text)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  booking public.bookings;
begin
  booking := private.lock_active_booking(booking_reference);

  if booking.payment_status not in ('unpaid', 'submitted') then
    raise exception 'not-allowed';
  end if;

  update public.bookings
  set payment_status = 'submitted', payment_reference = upi_reference, updated_at = now()
  where id = booking.id
  returning * into booking;

  return booking;
exception
  when unique_violation then
    raise exception 'payment-reference-used';
end
$$;

-- Staff only. Works on cancelled bookings too, because those may need a refund.
create function public.set_payment_status(booking_reference text, new_status text)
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

  select * into booking from public.bookings where reference = booking_reference for update;

  if not found then
    raise exception 'not-found';
  end if;

  if not coalesce(
    case new_status
      when 'received' then booking.payment_status in ('unpaid', 'submitted')
      when 'unpaid' then booking.payment_status in ('submitted', 'received')
      when 'refunded' then booking.payment_status = 'received' and booking.status = 'cancelled'
    end,
    false
  ) then
    raise exception 'not-allowed';
  end if;

  update public.bookings
  set payment_status = new_status,
      payment_reference = case when new_status = 'unpaid' then null else payment_reference end,
      updated_at = now()
  where id = booking.id
  returning * into booking;

  return booking;
end
$$;

revoke execute on function
  public.submit_payment(text, text),
  public.set_payment_status(text, text)
from public, anon, authenticated;

grant execute on function
  public.submit_payment(text, text),
  public.set_payment_status(text, text)
to authenticated;

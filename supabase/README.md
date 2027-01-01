# Setting up Supabase

Until you finish these steps the site runs as a demo. Do them in order.

## 1. Create the project

Create a project at [supabase.com](https://supabase.com/dashboard). Choose the Mumbai region
(`ap-south-1`), because it cannot be changed later.
The general Asia-Pacific option may pick another country, so look for the specific regions in the same list. Keep the database password somewhere safe. The website never
needs it.

## 2. Create the database

In the dashboard, open **SQL Editor**. For each file below, paste everything in it into a new query and run it.
Run each file once, in this order:

1. `supabase/migrations/20261226000001_booking_tables.sql`
2. `supabase/migrations/20261226000002_booking_rules.sql`
3. `supabase/migrations/20261226000003_booking_access.sql`
4. `supabase/migrations/20270101000001_upi_payments.sql`

**Run all four before going further.** The third one is what keeps patient details private.

## 3. Send codes instead of links

Free projects need their own email provider before Supabase lets you change the email templates. For testing, a
Gmail account works:

1. Turn on 2-Step Verification for the Google account, then create an
   [app password](https://myaccount.google.com/apppasswords).
2. In Supabase, open [the SMTP settings](https://supabase.com/dashboard/project/_/auth/smtp), turn on custom SMTP
   and enter:

   | Setting | Value |
   | --- | --- |
   | Sender email | The Gmail address |
   | Sender name | RenoLife |
   | Host | `smtp.gmail.com` |
   | Port | `465` |
   | Username | The Gmail address |
   | Password | The app password, without spaces |

The app password belongs only in Supabase. Never put it in this project.

Then open **Authentication > Email Templates**. Change the message in both **Confirm sign up** (sent to new people)
and **Magic link or OTP** (sent to returning people) to:

```html
<p>Your RenoLife code is {{ .Token }}</p>
```

## 4. Connect the website

1. Copy `.env.example` to a new file called `.env.local`.
2. In the dashboard, click **Connect** and copy the project URL and the publishable key
   (it starts with `sb_publishable_`) into `.env.local`.
3. Stop and restart `npm run dev`. The demo banner disappears when it is connected.

Never put the secret key (`sb_secret_...`) in this project. It skips every access rule.

## 5. Make someone staff

1. Open `/clinic` on the site and sign in with the staff member's email address.
2. In **SQL Editor**, run this with their address:

   ```sql
   insert into public.staff (user_id)
   select id from auth.users where email = 'staff@example.com';
   ```

3. Sign out and in again on the site. **Clinic settings** is where staff change sessions, chairs, hours and price.

To remove someone, run:

```sql
delete from public.staff
where user_id = (select id from auth.users where email = 'staff@example.com');
```

## 6. Take payments by UPI

In **Clinic settings**, enter the clinic's UPI ID and the name on that account. Scan the QR code on a test booking
and check that your UPI app shows the right name before telling patients about it.

The website cannot see the bank account, so nothing is marked as paid automatically:

1. The patient pays with the QR code, then enters the 12-digit UPI reference number.
2. Staff look for that number and amount in the clinic's own UPI app or bank statement. A patient's screenshot is
   not proof of payment.
3. Staff press **Payment received**, then **Confirm booking**.

Refunds are sent from the clinic's UPI app. After cancelling the booking and sending the money, press
**Mark as refunded**.

## Before real patients use it

- **Email:** Replace Gmail with a provider made for sending from websites, using the clinic's own domain. Supabase
  starts at 30 emails an hour with custom SMTP, which you can raise under **Authentication > Rate Limits**.
- **Unpaid bookings** keep their chair until staff cancel them, so check the list every day.
- **Security review, privacy policy and patient consent** still need to be done.

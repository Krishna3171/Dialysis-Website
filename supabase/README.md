# Setting up Supabase

Until you finish these steps the site runs as a demo. Do them in order.

## 1. Create the project

Create a project at [supabase.com](https://supabase.com/dashboard). Choose the Mumbai region, and keep the
database password somewhere safe. The website never needs it.

## 2. Create the database

In the dashboard, open **SQL Editor**. For each file below, paste everything in it into a new query and run it.
Run each file once, in this order:

1. `supabase/migrations/20261226000001_booking_tables.sql`
2. `supabase/migrations/20261226000002_booking_rules.sql`
3. `supabase/migrations/20261226000003_booking_access.sql`

**Run all three before going further.** The third one is what keeps patient details private.

## 3. Send codes instead of links

Open **Authentication > Email Templates**. Change the message in both **Confirm sign up** (sent to new people)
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

## Before real patients use it

- **Email:** Supabase's own email service is only for testing. It sends two messages an hour, and only to people
  in your Supabase organisation. Add your own provider under **Authentication > Emails > SMTP Settings**.
- **Payments** are not connected. Bookings are made without paying.
- **Security review, privacy policy and patient consent** still need to be done.

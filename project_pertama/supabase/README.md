# QFest account, XP, and Wrapped backend

The Playground uses Supabase Auth with email OTP. The browser only contains the Supabase project URL and publishable anon key; never put the `service_role` key in a page or commit it.

## Setup

1. Create a Supabase project and enable email sign-in/OTP.
2. In the Supabase SQL Editor, run [`schema.sql`](./schema.sql).
3. Run [`memories.sql`](./memories.sql) to enable the shared Peta Kenangan gallery. Gallery media is public; uploading requires a signed-in account.
4. In Authentication → URL Configuration, add the deployed Playground URL to the allowed redirect URLs.
5. Put the project URL and publishable anon key in `project_pertama/supabase-config.js`.
6. From the `project_pertama` folder, log in, link the project, and deploy the Edge Function:

   ```powershell
   supabase login
   supabase link --project-ref ranerizyawwfjqflbimb
   supabase functions deploy award-xp
   ```

   Supabase injects the URL, publishable key, and secret key into the Edge Function runtime. The secret key is used only server-side and must never be copied into a page.
7. Serve `project_pertama` from the same origin for `index.html`, `wrapped.html`, and the Peta Kenangan page; the Supabase Auth session is shared between those pages.

Peta Kenangan stores media in the public `qfest-memories` bucket (10 MB maximum per photo, 25 MB per video) and metadata in `public.memories`. Anyone can view submitted media and captions; only authenticated users can upload.

## XP rules

- The database trigger grants 150 XP once when an Auth user is created.
- The `award-xp` Edge Function independently parses and checks each HTML Express mission submission. A passing mission grants 20 XP once per account and mission.
- XP amounts and event IDs are fixed on the server. Authenticated users can read only their own profile and XP ledger; the browser cannot insert or edit XP rows.
- Add other activities only with their own server-side evidence validator and fixed award rule. A browser event or client-supplied XP value is not proof.

## Local setup status

The project URL and anon key are intentionally blank until a Supabase project is selected/configured. The UI will state this explicitly rather than silently falling back to browser-only accounts.

# NewsDesk — custom-coded multilingual news website

This starter project uses plain HTML, CSS and JavaScript, with Supabase for the database and secure administrator authentication.

## Included
- Responsive public news homepage
- English, Hindi and Punjabi language selector
- Category filters and search
- Article detail popup
- Admin sign-in, create, edit, delete, draft and publish
- Supabase Row Level Security policies

## 1. Open the project
Unzip the folder and open it in Visual Studio Code. To preview locally, use VS Code's Live Server extension, or run a local static server from this folder:
`python -m http.server 8000`
Then visit `http://localhost:8000`.

The homepage displays sample preview cards until Supabase is configured.

## 2. Create the free database project
1. Create an account at https://supabase.com/
2. Create a new project and keep the database password safe.
3. Open **SQL Editor** in your Supabase project.
4. Open `supabase-schema.sql`, copy all its SQL, paste it into SQL Editor and run it.
5. Open **Project Settings → API** (or API Keys) and copy the Project URL and publishable/anon key. Never use the `service_role` or secret key in browser code.

## 3. Configure the website
Open `app.js` and `admin.js`. In each file replace:
- `YOUR_SUPABASE_URL` with your Supabase Project URL
- `YOUR_SUPABASE_ANON_KEY` with your publishable/anon key (or legacy anon public key)

Use the same values in both files.

## 4. Create the first administrator
1. In Supabase, open **Authentication → Users**.
2. Add a user with your own email and a strong password. Disable public sign-ups in Authentication settings if they are enabled; admins should be provisioned by the project owner.
3. Copy the user's UUID/UID.
4. In SQL Editor run:
   `insert into public.admin_users (user_id) values ('PASTE-USER-UUID-HERE');`
5. Open `admin.html` and sign in with that email and password.

The admin dashboard checks membership in `admin_users`. Do not add an admin-management or public sign-up form to the public website.

## 5. Publish for free with GitHub Pages
1. Create a GitHub account at https://github.com/
2. Create a new public repository, for example `newsdesk`.
3. Upload the project files (index.html, styles.css, app.js, admin.html, admin.css, admin.js). Keep the SQL and README in the repo only if you are comfortable making the schema public; never upload passwords or secret keys.
4. In repository **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
5. GitHub will provide your public website address. Your admin page will be at `/admin.html`.

## Notes before launch
- Free hosting and database quotas/limits can change; check the provider's current plan.
- The Supabase browser key is designed to be public. Security depends on the Row Level Security policies in the SQL script. Never expose the service-role key.
- Article image URLs must be public HTTPS image links. This starter does not upload image files.
- Each language version is a separate article record. Publish the English, Hindi and Punjabi versions separately, selecting the right language in the admin form.
- Add your own About, Contact, Privacy Policy and editorial standards pages before a public launch.
- Verify facts, cite original sources, correct errors transparently, and respect image and article copyrights. Do not copy entire articles from other publishers.

# Student Task Planner

Student Task Planner helps students keep assignments from Rize, Canvas, and other classes in one place. Each task has a title, description, due date, and completion status. The Home page also shows upcoming U.S. public holidays.

## Technology

React, TypeScript, Vite, React Router, Supabase Auth and Database, Nager.Date API, CSS, Vitest, and React Testing Library.

## Pages

- `/login` and `/register`: sign in or create an account.
- `/`: task counts, upcoming deadlines, and U.S. holidays.
- `/tasks`: add tasks and filter them by status.
- `/tasks/:taskId`: edit, complete, or delete one task.
- `/profile`: account email and an admin link when applicable.
- `/admin`: view and manage all tasks; available only to an administrator.
- Other URLs show a 404 page.

Home, Tasks, Task Details, Profile, and Admin require login. The admin page also checks the user's role. These route checks guide the user; Supabase Row Level Security (RLS) is what actually restricts database access.

## Set up Supabase

1. Create a Supabase project at https://supabase.com/dashboard.
2. In **SQL Editor**, run `supabase/setup.sql` once. It creates the tasks table and access rules.
3. In the project's **Connect** dialog, copy the Project URL and **publishable key**. Do not use a secret key or service-role key in this frontend.
4. Copy `.env.example` to `.env.local` and replace both sample values. Vite variable names must match exactly:

   ```text
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

5. In Supabase **Authentication → URL Configuration**, set the Site URL to `https://student-task-planner-nine.vercel.app` and keep `http://localhost:5173/` as an allowed redirect URL for local testing. If email confirmation is enabled, users confirm their email before they can log in.
6. Register your own account in the app. To make that account an admin, run this in the Supabase SQL Editor, replacing the email with your own registered email:

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'YOUR_EMAIL';
   ```

   Log out and log in again to receive an updated token. Never add a role selection to the public registration form.

`.env.local` is ignored by Git. The publishable key is meant to run in a browser and is **not a secret**. The Supabase secret/service-role key must never appear in Vite variables or this repository.

## Run locally

1. Run `npm install` to install dependencies.
2. Run `npm run dev` and open the local URL printed by Vite.
3. Create two regular accounts. Check that one cannot see or edit the other's tasks, including after refreshing or logging out and back in.
4. Sign in with the admin account and check `/admin`.

Other commands: `npm test` runs component tests, `npm run typecheck` checks TypeScript, `npm run lint` checks code style, and `npm run build` creates the production files in `dist`.

## APIs and state

`AuthContext` stores the signed-in user and listens for Supabase session changes. Supabase Auth issues and refreshes the JWT; the app never creates or copies a token itself. `TaskContext` loads the signed-in user's tasks and updates its list after successful create, edit, completion, or delete requests. The tasks table stores `user_id`, so RLS permits regular users to manage their own tasks. An admin role in server-controlled app metadata permits the admin page to manage all tasks.

The Home page fetches upcoming U.S. public holidays from Nager.Date with `fetch`. This API needs no key. The page shows loading, error with Retry, and empty states. Tasks still work if the holiday API fails.

Task input is rendered as text by React; the app does not inject it as HTML. Database changes use the Supabase client with a bearer authorization token, rather than a cookie sent automatically by the browser. This avoids the usual cookie-based CSRF risk for these forms. Supabase manages session persistence and logout; the app does not store passwords or manually handle JWTs. Browser-stored sessions still depend on keeping the app free from XSS.

## Use of AI

I used AI to help me understand Supabase and implement authentication and task storage. I checked the steps against Supabase's official documentation, reviewed the code, and tested login, task access, and admin permissions myself. I also used AI to help with the responsive CSS and checked the layouts on mobile, tablet, and desktop.

## Tests

`src/__tests__/App.test.jsx` uses mocks for Supabase and Nager.Date. It covers registration feedback, login errors and success, logout, route guards, task create/edit/complete/filter/delete, user-specific task loading, admin access, task API retry, holiday API error/empty cases, and missing routes or task IDs. These tests do not replace a real two-account check against your Supabase project and its RLS policies.

## Verification

Checked locally on December 2, 2026: `npm test` passed 15/15 tests, `npm run lint` passed, and `npm run build` completed. With the configured Supabase project, registration/login, task persistence after refresh, separation between two accounts, and admin editing another user's task were checked manually. On the Vercel deployment, I signed in, saw my saved tasks, refreshed the Tasks page to check they remained, and opened the Admin page with my admin account. Updated screenshots of the local version are included below.

## Deployment

The app can be deployed from GitHub to Vercel. Use the repository root, build command `npm run build`, and output directory `dist`. `vercel.json` sends direct page URLs to React Router. In Vercel project settings, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for Production (and Preview if needed). Redeploy after adding or changing them. Then test registration, login, task persistence, admin access, and direct page URLs on the deployed site.

Live application: https://student-task-planner-nine.vercel.app/.

## Screenshots

These screenshots show the current local version:

- [Login on desktop](docs/screenshots/login-desktop.png)
- [Home on desktop](docs/screenshots/home-desktop.png)
- [Tasks on desktop with a saved task](docs/screenshots/tasks-desktop.png)
- [Task details on desktop](docs/screenshots/task-details-desktop.png)
- [Admin on desktop with tasks from two users](docs/screenshots/admin-desktop.png)
- [Home on tablet at 768px](docs/screenshots/home-tablet.png)
- [Tasks on mobile](docs/screenshots/tasks-mobile.png)

## Known setup step

A Supabase project and its local/Vercel environment values are required for real authentication and task storage. Until they are configured, the login form explains that Supabase must be set up. There is no direct Canvas or Rize account integration; assignments are entered manually.

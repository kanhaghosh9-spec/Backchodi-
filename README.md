# ELITETOSSLINE — Cricket website starter

A premium, responsive ELITETOSSLINE cricket website with:
- Live match cards
- Upcoming fixtures
- Recent results
- HLS video playback for streams you own or are authorized to distribute
- Admin sign-in and match management
- Free static hosting on Cloudflare Pages + Supabase free tier (subject to current plan limits)

## 1. What you need
- A GitHub account
- A Cloudflare account
- A Supabase account
- An email address for your admin account

## 2. Create the database
1. Open https://supabase.com/ and create a project.
2. Open **SQL Editor** in the Supabase dashboard.
3. Open `supabase-setup.sql` from this project, copy all SQL and paste it into SQL Editor.
4. Replace `YOUR_ADMIN_EMAIL@example.com` with the exact email you will use to sign in.
5. Run the SQL.
6. In Supabase, open **Authentication → Users → Add user** and create your admin email/password. Use a strong, unique password.

The SQL policy checks the authenticated email, so only that email can add, edit or delete match rows. Never put a Supabase `service_role` key in this website.

## 3. Connect the website to Supabase
1. In Supabase open **Project Settings → API** (or **Data API**).
2. Copy the **Project URL** and the public **anon / publishable key**.
3. Open `app.js`.
4. Replace:
   - `PASTE_SUPABASE_PROJECT_URL` with your Project URL
   - `PASTE_SUPABASE_ANON_KEY` with your public anon/publishable key
5. Save the file. The anon key is designed for browser use when Row Level Security is enabled. Never paste a service_role or secret key here.

## 4. Test on your computer
Open `index.html` in a browser. For reliable testing, run a small local web server (for example VS Code Live Server) because browser security rules can affect scripts opened as local files.

Without Supabase credentials, the page displays demo data and the admin dashboard will tell you to connect Supabase.

## 5. Free hosting with Cloudflare Pages
1. Create a new GitHub repository, for example `elitetossline`.
2. Upload these files to the repository root: `index.html`, `style.css`, `app.js`, `supabase-setup.sql`, `README.md`.
3. Sign in to Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
4. Choose your GitHub repository.
5. Framework preset: **None**. Build command: leave empty. Build output directory: `/` (or `.` if the dashboard asks for a directory).
6. Deploy. Cloudflare gives you a `elitetossline.pages.dev`-style address (if the project name is available).
7. Every push to your connected GitHub branch will trigger a new deployment.

Cloudflare free-plan limits and product labels can change; check the current dashboard if a menu differs.

## 6. Add a match
1. Open your deployed site and choose **Admin login**.
2. Sign in with the Supabase user created above.
3. Add both teams, title, status, date/time, venue and score/result.
4. For a live broadcast, paste an HLS `.m3u8` URL from a provider that has authorized you to embed/distribute that stream.
5. Save. The public site will show the match.

## 7. Stream notes
- This player supports HLS (`.m3u8`) through native browser playback or hls.js.
- Your stream provider must permit embedding and cross-origin requests (CORS) from your website domain.
- A URL copied from a TV broadcaster or unofficial streaming site is not automatically authorized. Do not rebroadcast copyrighted matches without permission.
- This starter does not scrape, relay, bypass DRM, or provide access to paid broadcast feeds.
- HLS playback can fail if the provider blocks your domain, requires signed headers/cookies, or uses DRM. Ask the authorized provider for an embed method supported by browsers.

## 8. Troubleshooting
- **Matches not loading:** check Supabase URL/key, SQL table and public SELECT policy.
- **Admin cannot save:** check that the signed-in email exactly matches the email in all three admin policies. Confirm you ran the SQL after replacing the placeholder.
- **Sign-in fails:** check the user exists under Authentication → Users and that the password is correct.
- **Stream black screen:** confirm the URL is a browser-compatible HLS URL and the provider allows CORS/embedding.
- **Never expose service_role keys** in `app.js`, GitHub or any browser code.

## Project files
- `index.html` — page layout
- `style.css` — premium dark styling
- `app.js` — match rendering, Supabase connection, admin and HLS player
- `supabase-setup.sql` — database table and access policies

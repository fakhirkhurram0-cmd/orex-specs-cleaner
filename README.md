# Orex Specs Cleaner — Website starter

A premium animated wholesale website for optical shops in Karachi.

## Included
- Next.js App Router
- 3D hero scene using React Three Fiber / Three.js
- Product catalogue (30ml Rs.60, 60ml Rs.70)
- Wholesale order form (50 / 100 / custom; custom minimum 50)
- COD-only checkout
- Shop name, phone and Karachi shop address collection
- Supabase database and Row Level Security
- Admin login, overview, product price management, order status management and campaign creation

## 1. Create Supabase project
1. Create a new Supabase project.
2. Open SQL Editor.
3. Run `supabase/schema.sql`.
4. In Authentication > Users, create an admin user with your email and a strong unique password.
5. Copy the new user's UUID.
6. In SQL Editor run:
   `update public.profiles set role = 'admin' where id = 'YOUR_AUTH_USER_UUID';`

Do not use a password shared in a chat. Set a fresh password directly in Supabase.

## 2. Configure local project
1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env.local`.
3. Add your Supabase Project URL and anon/public key.
4. In a terminal run:
   `npm install`
   `npm run dev`
5. Open `http://localhost:3000`.

## 3. Deploy to GitHub and Vercel
1. Create a private GitHub repository.
2. Upload the project files (do not upload `.env.local`).
3. Import the repository in Vercel.
4. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel Project Settings > Environment Variables.
5. Deploy.

## 4. Admin
- Public website: `/`
- Admin login: `/admin/login`
- Admin dashboard: `/admin`

The admin dashboard is protected by Supabase Auth and the `profiles.role = 'admin'` check. RLS policies enforce permissions in the database.

## Important launch checks
- Replace the generated 3D bottle illustration with an approved 3D model or carefully prepared product assets before presenting it as an exact Orex bottle. The current 3D scene is a stylized placeholder and does not reproduce the actual logo or label.
- Upload the approved Orex logo and actual 30ml / 60ml bottle photographs and add product image management before launch.
- Add server-side order price verification before accepting live commercial orders. This starter calculates the total in the browser for preview; a production checkout should calculate it from trusted database prices using a server-side function.
- Add rate limiting / CAPTCHA and spam protection before public launch.
- Confirm delivery charges, order confirmation workflow, and custom branding enquiry details.
- Only accept Karachi addresses at launch; the form currently asks for a Karachi address but does not geocode/verify city boundaries.
- The admin campaign module currently creates records; full campaign banner editor, scheduling display, discount application and homepage content editor are next-stage features.

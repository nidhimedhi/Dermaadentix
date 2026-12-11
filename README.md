# DermaDentix — Advanced Skin & Dental Clinic Website

A responsive, single-view website built for **DermaDentix** (Baner-Pashan Link Road, Pune), led by **Dr. Mugdha Deshpande-Vanave** and **Dr. Akash Vanve**.

## Files
- `index.html` — Single-view clinic website (`Home`, `Doctors`, `Services`, `Clinic`, `Reviews`, `FAQ`, `Contact`)
- `styles.css` — Responsive clinical-luxury stylesheet with Dark/Light Mode
- `script.js` — Single-view navigation, service category filters, photo lightbox, FAQ accordion, Supabase sync, and WhatsApp-connected appointment booking (`+91 98908 02620`)
- `supabase-config.js` — Client configuration for your Supabase Project URL & Publishable/Anon Key
- `supabase-schema.sql` — PostgreSQL tables (`appointments` & `reviews`) with Row Level Security (RLS) policies
- `images/` — Clinic, equipment, treatment, inauguration, logo, and doctor portrait photos

## Connecting Your Supabase Database
1. Open your project at [supabase.com](https://supabase.com) (or create a new project).
2. Go to **SQL Editor**, paste the contents of `supabase-schema.sql`, and click **Run**.
3. Go to **Project Settings → API** (or **Connect / Data API**), copy your **Project URL** and **Publishable / anon key** (never paste the `service_role` secret key).
4. Paste them into `supabase-config.js`:
   ```js
   window.DERMADENTIX_SUPABASE = {
     url: 'https://YOUR-PROJECT-ID.supabase.co',
     anonKey: 'YOUR-PUBLISHABLE-OR-ANON-KEY',
   };
   ```
5. Deploy all files (`index.html`, `styles.css`, `script.js`, `supabase-config.js`, `images/`) to your web host. New appointments will save securely to `appointments` (visible inside your Supabase Dashboard), and customer reviews will save to and load from `reviews`.

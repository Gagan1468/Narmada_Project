# NarmadaWatch Backend (Supabase + Gemini + Mem0 + Google Maps)

## 1. Host Database on Supabase (Always Online)
1. Create a free project at https://supabase.com
2. Open **SQL Editor** and run `backend/supabase-schema.sql`
3. Copy your **Project URL** and **anon / service_role keys** into `.env.local`

## 2. Environment Variables (`.env.local`)
Copy `.env.example` to `.env.local` in `c:\Hackathon\narmada-watch\.env.local` and fill in:
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` — Enables Google Maps Satellite/Hybrid mode & Satellite Auto-Scan
- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` (plus `SUPABASE_SERVICE_ROLE_KEY`) — Persists users, reports, and satellite scans online
- `GEMINI_API_KEY` — Powers **Narmada Mitra AI** chatbot (`gemini-2.5-flash`)
- `MEM0_API_KEY` — Enables persistent AI memory learning from every citizen report & satellite scan

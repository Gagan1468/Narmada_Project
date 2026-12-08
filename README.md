# NarmadaWatch — Jabalpur River Conservation & NGT Intelligence

> **Project Narmada (Challenge 03):** A full-stack civic-tech and environmental intelligence platform built to monitor, simulate, and reduce untreated sewage discharge in the **Narmada River** across **Jabalpur** (Bargi Dam → Gwarighat → Jilahari Ghat → Tilwara Ghat → Lamhetaghat → Bhedaghat).

---

## Problem Context
A Joint Committee report to the **National Green Tribunal (NGT)** highlighted gaps in Jabalpur's sewer connections and diversion of untreated drains into the Narmada River. **NarmadaWatch** bridges the gap between municipal authorities, NGT monitoring, and citizens through real-time river telemetry, a drain-interception digital twin, satellite plume scanning, and self-learning AI.

---

## Key Features

- **Exact Geospatial River Map + Animated Water Flow**
  - Uses the **218-point OpenStreetMap Narmada River centerline** (`src/lib/narmada-river-coords.ts`) with an animated downstream water-flow current over Satellite & Street views.
  - Plots 6 Jabalpur ghat monitoring stations, 6 NGT-flagged drain/sewer hotspots, and live citizen reports.
- **Satellite Auto-Scan Mode (`/api/scan`)**
  - Sweeps the Jabalpur Narmada corridor to highlight high-turbidity discharge plumes and bankside anomalies with confidence scores and NTU turbidity indices, syncing findings to Supabase and Mem0.
- **NGT Drain Interception & STP Digital Twin**
  - Interactive simulator (`src/components/DrainSimulator.tsx`) where authorities can toggle untreated drains (*Gwarighat Nallah*, *Omti Nallah*, *Khandari Drain*, *Polipathar Sewer*, etc.) and adjust STP efficiency (`60%–98%`) to see real-time impacts on **DO, BOD, Fecal Coliform, CPCB Bathing Compliance**, and estimated Capex (₹ Cr).
- **Water Quality Visualization**
  - Upstream-to-downstream **BOD vs. Dissolved Oxygen** bar charts with the **CPCB Class-B Bathing Limit (BOD ≤ 3.0 mg/L)** reference line, plus 7-day health trends per ghat.
- **Citizen Pollution Reporting + Admin Control Center (`/api/reports`)**
  - Citizens can drop a GPS pin on the map, attach a photo, and submit reports (`Unresolved`, `To Be Resolved`, `Resolved`).
  - **Predefined Admin Access** (in the same Sign In modal) unlocks status filtering, one-click triage (`Unresolved` / `To Be Resolved` / `Resolved`), report deletion, and **CSV Export**.
- **Narmada Mitra AI (`/api/assistant`) + Mem0 Persistent Memory**
  - Powered by **Google Gemini** (`gemini-flash-latest`) with **Mem0** (`src/lib/mem0.ts`) so the AI learns from every submitted citizen report and satellite scan, with a resilient telemetry fallback.
- **Bilingual Support (English + हिन्दी)**
  - Instant top-bar toggle translating the hero, navigation, ghats, simulator, reporter, and AI assistant.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons, Recharts, Leaflet
- **Backend & Database:** Next.js API Routes + **Supabase** (`backend/supabase-schema.sql`)
- **AI & Memory:** **Google Gemini API** + **Mem0 AI Memory**
- **Deployment:** Vercel + GitHub

---

## Project Structure

```text
narmada-watch/
├── backend/
│   ├── README.md
│   └── supabase-schema.sql        # Supabase tables: narmada_users, pollution_reports, satellite_scans
├── public/
│   └── logo.png                   # NarmadaWatch brand logo
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── assistant/route.ts # Narmada Mitra AI (Gemini + Mem0 + telemetry fallback)
│   │   │   ├── auth/route.ts      # Citizen & Admin authentication
│   │   │   ├── reports/route.ts   # CRUD for citizen pollution reports + Mem0 sync
│   │   │   └── scan/route.ts      # Satellite Auto-Scan endpoint
│   │   ├── globals.css            # Glassmorphism, neumorphism, aurora & water-flow CSS
│   │   └── page.tsx               # Unified hero + dashboard workspace
│   ├── components/
│   │   ├── NarmadaHero.tsx        # Looping video hero + single fixed glass navbar
│   │   ├── RiverMap.tsx           # Leaflet satellite/street map + animated river flow + auto-scan
│   │   ├── DrainSimulator.tsx     # NGT drain interception digital twin
│   │   ├── WaterQualityCharts.tsx # Recharts BOD/DO & 7-day ghat trends
│   │   ├── CitizenReporter.tsx    # Report submission + Admin triage feed + CSV export
│   │   ├── NarmadaMitraChat.tsx   # AI conservation assistant UI
│   │   └── SignInModal.tsx        # Unified Sign In / Sign Up / Admin modal
│   └── lib/
│       ├── i18n.ts                # English & Hindi dictionary
│       ├── mem0.ts                # Mem0 memory client + local fallback
│       ├── narmada-data.ts        # Jabalpur ghat & drain dataset + simulation engine
│       ├── narmada-river-coords.ts# 218-point OSM Narmada River centerline
│       └── supabase-server.ts     # Supabase server client
└── .env.example
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and add your keys:
   ```env
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   GEMINI_API_KEY=
   MEM0_API_KEY=
   ```
3. **Initialize Supabase:**
   Run `backend/supabase-schema.sql` in your Supabase **SQL Editor**.
4. **Run the development server:**
   ```bash
   npm run dev
   ```

---

## Demo Credentials
- **Admin Login** (Sign In → **Admin** tab):
  - **Username:** `admin@narmadawatch.in` (or `admin`)
  - **Password:** `narmada2026`

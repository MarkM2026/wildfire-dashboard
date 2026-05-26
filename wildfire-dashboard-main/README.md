# 🔥 Global Wildfire Dashboard

A modern SaaS-style data visualization dashboard tracking global wildfire burn area from 2012 to present. Built with **React + Vite**, **Recharts**, and **Supabase**.

## Live Demo

> https://wildfire-dashboard-alpha.vercel.app/

---

## Features

- **4 KPI Cards** — total area burned, yearly average, 2026 total, and top 5 countries
- **Line Chart** — cumulative global burn area by week, with per-year toggle and dimming
- **Column/Bar Chart** — weekly burn area by country & year with dropdown filters
- **Pie Chart** — continental distribution of burn area by year
- **Data Table** — paginated raw data explorer with filters
- **Dark / Light Mode** — persisted to localStorage
- **Export to PNG** — each chart section has a one-click export button
- **Responsive layout** — works on mobile, tablet, and desktop
- **Animated transitions** — charts animate in on load

---

## Tech Stack

| Layer | Tool |
|---|---|
| Frontend | React 18 + Vite |
| Charts | Recharts 2 |
| Data | Supabase (PostgreSQL REST API) |
| Styling | Plain CSS with CSS Variables |
| Export | html2canvas |
| Deployment | Vercel |

---

## Getting Started Locally

### Prerequisites

- Node.js 18+
- npm 9+
- A Supabase project with the `weekly_wildfire_data` table

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/wildfire-dashboard.git
cd wildfire-dashboard
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the root of the project:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

> ⚠️ Use your **anon/public** key, NOT the service_role key.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Building for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

---

## Deploying to Vercel

1. Push your project to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and click **"Add New Project"**
3. Import your GitHub repo
4. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**

Vercel auto-detects Vite and configures the build correctly (`npm run build`, output `dist`).

---

## Project Structure

```
wildfire-dashboard/
├── src/
│   ├── api/
│   │   └── wildfire.js          # All Supabase query functions
│   ├── components/
│   │   ├── charts/
│   │   │   ├── LineChartSection.jsx   # Cumulative global line chart
│   │   │   ├── BarChartSection.jsx    # Weekly country bar chart
│   │   │   ├── PieChartSection.jsx    # Continental pie chart
│   │   │   └── DataTable.jsx          # Raw data table
│   │   ├── kpi/
│   │   │   └── KpiSection.jsx         # 4 KPI summary cards
│   │   ├── Navbar.jsx
│   │   └── Footer.jsx
│   ├── utils/
│   │   ├── format.js            # Number/area formatting helpers
│   │   └── exportPng.js         # html2canvas PNG export
│   ├── styles/
│   │   ├── index.css            # Global styles + CSS variables
│   │   └── App.css              # Layout grid
│   ├── App.jsx
│   └── main.jsx
├── public/
│   └── favicon.svg
├── index.html
├── package.json
├── vite.config.js
├── clean_data.py                # Data processing and uploading script
├── analysis.py                  # Sample data querying script
├── geo_reference.csv            # Utilized by clean_data.py
└── .env                         # Not committed to git
```

---

## Data Source

Wildfire data sourced from **[Our World in Data – Wildfires](https://ourworldindata.org/wildfires)**, stored and served via **Supabase**.

The dataset covers weekly wildfire burn area in hectares for all countries, continents, and global aggregates from 2012 to 2026.

---

## Database Schema

```sql
create table public.weekly_wildfire_data (
  id text not null,
  "Entity" text null,
  "Code" text null,
  "Geo_Type" text null,
  "Year" bigint null,
  "Week" bigint null,
  "Area" double precision null,
  "Area Normalized" double precision null,
  "Area Zscore" double precision null,
  "Area Log" double precision null,
  "Is Outlier" boolean null,
  constraint weekly_wildfire_data_pkey primary key (id)
);
```

---

## License

MIT

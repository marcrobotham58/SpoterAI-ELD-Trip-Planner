# SpoterAI — ELD Trip Planner

A full-stack web application that takes truck trip details as input and outputs:
- **A route map** with stops and rest information
- **Driver's Daily Log (ELD) sheets** auto-drawn for each day of the trip

---

## Architecture

```
src/
├── backend/      # Django + DRF  (Python 3.14)
└── frontend/     # Next.js 16 + Material UI v9  (Node 22)
```

### Free APIs Used (no keys required)
| Service | Purpose |
|---------|---------|
| [Nominatim (OpenStreetMap)](https://nominatim.openstreetmap.org) | Address → lat/lng geocoding |
| [OSRM (Project-OSRM)](http://router.project-osrm.org) | Driving route & distance |
| [OpenStreetMap Tiles](https://tile.openstreetmap.org) | Map tiles (via Leaflet) |

---

## HOS Rules Implemented (70-hr / 8-day, no adverse conditions)

| Rule | Value |
|------|-------|
| Max driving per shift | 11 hours |
| Max on-duty window | 14 hours |
| Break after consecutive driving | 30 min after 8 hrs |
| Mandatory rest | 10 hrs (7h Sleeper Berth + 3h Off Duty) |
| Cycle limit | 70 hours / 8 days |
| Pre-trip inspection | 30 min |
| Pickup / Drop-off | 1 hour each |
| Post-trip inspection | 1 hour |
| Fuel stop interval | Every 1,000 miles (15 min) |

---

## Quick Start

### Backend

```bash
cd backend
python -m pip install -r requirements.txt
python manage.py runserver
# API available at http://localhost:8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# App available at http://localhost:3000
```

### Running Tests

```bash
# Backend (54 tests)
cd backend
python -m pytest tests/ -v

# Frontend (47 tests)
cd frontend
npm test
```

---

## Deployment

Deploy in this order: **backend on Render** first (you need the public API URL), then **frontend on Netlify** with that URL in `NEXT_PUBLIC_API_URL`.

### Backend — [Render](https://render.com)

1. **Create a Web Service** (Dashboard → New → Web Service). Connect your Git repository.
2. **Root directory:** leave empty if the repo root contains `backend/`, or set **Root Directory** to `backend` if Render allows only that subfolder as the service root.
3. **Runtime:** Python 3.12+ (3.14 if available on Render; otherwise use the latest Python the platform offers).
4. **Build command:**
   ```bash
   pip install -r requirements.txt && python manage.py migrate --noinput
   ```
5. **Start command:**
   ```bash
   gunicorn config.wsgi:application --bind 0.0.0.0:$PORT
   ```
6. **Environment variables** (Render → your service → Environment):

   | Variable | Example | Notes |
   |----------|---------|--------|
   | `SECRET_KEY` | *(long random string)* | Required in production; do not reuse the dev default. |
   | `DEBUG` | `False` | Disables debug mode and enables proxy/HTTPS settings used with Render. |
   | `ALLOWED_HOSTS` | `your-service-name.onrender.com` | Comma-separated hostnames (no `https://`). Add your custom domain if you use one. |
   | `CORS_ALLOWED_ORIGINS` | `https://your-site.netlify.app` | Comma-separated origins for the browser frontend. Include the exact Netlify URL (scheme + host, no trailing slash). |
   | `NOMINATIM_USER_AGENT` | `your-app-name/1.0 (your-contact@example.com)` | Optional; Nominatim expects a valid User-Agent. |

7. After deploy, copy the service URL (e.g. `https://your-service-name.onrender.com`). Use it as the API base for the Netlify step below.

**Notes**

- The app uses **SQLite** by default (`backend/db.sqlite3`). On Render, the filesystem is ephemeral: the DB file is recreated when the instance restarts. For a stateless API this is often acceptable; for durable data, switch to a managed database and update `DATABASES` in `config/settings.py`.
- Free Render instances **spin down** after inactivity; the first request after idle may be slow (cold start).

---

### Frontend — [Netlify](https://www.netlify.com)

1. **Create a site** from Git (Dashboard → Add new site → Import from Git).
2. **Base directory:** set to **`frontend`** so installs and builds run inside the Next.js app (this matches `frontend/netlify.toml`).
3. **Build command:** `npm run build` (already set in `netlify.toml`).
4. **Publish directory:** handled by **`@netlify/plugin-nextjs`**; keep the repo’s `netlify.toml` and ensure the Netlify Next.js plugin is enabled (the file lists it under `[[plugins]]`).
5. **Environment variables** (Site configuration → Environment variables):

   | Variable | Example | Notes |
   |----------|---------|--------|
   | `NEXT_PUBLIC_API_URL` | `https://your-service-name.onrender.com` | Must match your Render backend origin (no trailing slash). The browser calls this host from `tripApi.ts`. |

6. Deploy. Open the Netlify URL and run a trip plan; if the browser blocks requests, confirm `CORS_ALLOWED_ORIGINS` on Render includes your exact Netlify URL (`https://…netlify.app`).

**Notes**

- **Node:** `netlify.toml` sets `NODE_VERSION = "22"`; Netlify will use that for builds.
- After changing `NEXT_PUBLIC_*` variables, trigger a **new deploy** so Next.js embeds them at build time.

---

## API Reference

### `POST /api/trips/plan/`

**Request body:**
```json
{
  "current_location": "Washington, DC",
  "pickup_location":  "Richmond, VA",
  "dropoff_location": "Philadelphia, PA",
  "current_cycle_used": 10.0
}
```

**Response:**
```json
{
  "route": {
    "waypoints": [ ... ],
    "total_distance_miles": 350.0,
    "total_drive_time_hours": 5.5,
    "geometry": { "type": "LineString", "coordinates": [ ... ] }
  },
  "eld_logs": [
    {
      "day_index": 0,
      "total_miles": 350.0,
      "time_blocks": [
        { "status": "off_duty",             "start_hour": 0,   "end_hour": 8   },
        { "status": "on_duty_not_driving",  "start_hour": 8,   "end_hour": 8.5 },
        { "status": "driving",              "start_hour": 8.5, "end_hour": 14  },
        ...
      ],
      "remarks": [
        { "hour": 8.0, "location": "Washington, DC" },
        ...
      ],
      "total_hours": {
        "off_duty": 8.0,
        "sleeper_berth": 0.0,
        "driving": 5.5,
        "on_duty_not_driving": 2.5
      }
    }
  ]
}
```

**Status Codes:**
- `200` — Success
- `400` — Validation error (missing/invalid fields)
- `422` — Geocoding or routing failure
- `500` — Unexpected server error

---

## Project Structure

### Backend
```
backend/
├── config/                  # Django project settings & URL root
├── trips/
│   ├── services/
│   │   ├── hos_calculator.py   # Core HOS scheduling logic
│   │   ├── geocoding.py        # Nominatim wrapper
│   │   ├── routing.py          # OSRM wrapper + interpolation
│   │   └── trip_planner.py     # Orchestration service
│   ├── serializers.py          # Input validation
│   └── views.py                # API endpoint
└── tests/
    ├── test_hos_calculator.py  # 35 tests
    ├── test_views.py           # 19 tests
    └── test_routing.py         # 13 tests (with mocks)
```

### Frontend
```
frontend/src/
├── app/
│   ├── page.tsx               # Main page layout
│   └── ThemeRegistry.tsx      # MUI theme provider
├── components/
│   ├── TripForm/              # Input form with validation
│   ├── RouteMap/              # Leaflet map (SSR-safe)
│   └── ELDLogSheet/           # Canvas-drawn log sheets
├── hooks/
│   └── useTripPlanner.ts      # Data-fetching hook
├── api/
│   └── tripApi.ts             # Axios API client
└── types/
    └── index.ts               # Shared TypeScript types
```

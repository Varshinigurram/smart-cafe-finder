# ☕ Smart Cafe Finder

A location-aware cafe discovery platform with intelligent use-case recommendations (Study / Work / Chill), real-time Google Maps integration, community reviews, and favorites — built with the MERN stack and Vite.

---

## Features

- 🗺️ **Real-time map** with custom markers for cafes and your location
- 📚💻🍷 **Smart scoring** — rank cafes by how well they fit Study, Work, or Chill
- 🔍 **Debounced search** — 400ms debounce, no unnecessary API calls
- ⭐ **Filters** — rating, distance, open-now, price level (client-side, instant)
- ♥ **Favorites** — save cafes to MongoDB, persisted across sessions
- 💬 **Community reviews** — submit reviews with use-case tags, shown in modal
- 📸 **Photo proxy** — Google Photos piped through backend (API key never exposed)
- ⚡ **NodeCache** — 5-min cache for nearby/search, 10-min for details

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite 5 |
| Maps | Google Maps JavaScript API (`@react-google-maps/api`) |
| Backend | Node.js 20 + Express 4 |
| Database | MongoDB + Mongoose 8 |
| Places data | Google Places API (backend proxy only) |
| Caching | NodeCache (server) + sessionStorage (client) |
| Security | Helmet, express-rate-limit, CORS |

---

## Setup Instructions

### Prerequisites

- Node.js 20+
- MongoDB running locally or Atlas account
- Google Cloud account with **Maps JavaScript API** and **Places API** enabled

### API Key Setup

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project, enable **Maps JavaScript API** and **Places API**
3. Create **two** API keys:

   | Key | Restriction | Used in |
   |---|---|---|
   | Key 1 (Backend) | IP addresses → your server IP | `backend/.env` as `GOOGLE_PLACES_API_KEY` |
   | Key 2 (Frontend) | HTTP referrers → your domain | `frontend/.env` as `VITE_GOOGLE_MAPS_API_KEY` |

> **Security:** The backend key is never sent to the browser. All Google Places calls go through the Express proxy. The frontend key only loads the Maps JS library (map tiles, no Places API).

---

### Run Locally

**Backend:**
```bash
cd server
npm install
cp .env.example .env
# Edit .env: fill in GOOGLE_PLACES_API_KEY and MONGODB_URI
npm run dev
# Server starts at http://localhost:5000
```

**Frontend (new terminal):**
```bash
cd client
npm install
cp .env.example .env
# Edit .env: fill in VITE_GOOGLE_MAPS_API_KEY
npm run dev    # ← "npm run dev" not "npm start" (Vite)
# App starts at http://localhost:5173
```

The Vite dev server proxies all `/api/*` requests to Express on port 5000. No CORS issues during development.

---

### Environment Variables

**`server/.env`** (never commit this file):
```
GOOGLE_PLACES_API_KEY=your_google_places_api_key_here
MONGODB_URI=mongodb://localhost:27017/smart-cafe-finder
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

**`client/.env`** (never commit this file):
```
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_javascript_api_key_here
VITE_API_URL=http://localhost:5000/api
```

> **Vite note:** Only `VITE_*` prefixed variables are exposed to the browser bundle. Backend secrets must never have the `VITE_` prefix. Access frontend vars with `import.meta.env.VITE_*` — never `process.env` in frontend code.

---

### Production Build

```bash
cd client && npm run build
# Output is in client/dist/ — deploy to Vercel, Netlify, or serve via Nginx
```

For the backend, set `NODE_ENV=production` and `CLIENT_ORIGIN` to your deployed frontend URL.

---

## Project Structure

```
Smart Cafe Finder/
├── client/                        ← Vite + React frontend
│   ├── index.html                 ← Vite root HTML
│   ├── vite.config.js             ← Proxy config: /api → localhost:5000
│   ├── .env.example
│   └── src/
│       ├── main.jsx               ← Entry point
│       ├── App.jsx
│       ├── context/AppContext.jsx ← Global state, favorites, toasts
│       ├── hooks/
│       │   ├── useGeolocation.js
│       │   ├── useDebounce.js
│       │   ├── useCafes.js
│       │   └── useFavorites.js
│       ├── utils/api.js           ← Axios instance + API methods
│       ├── index.css              ← Design system (espresso palette)
│       └── components/
│           ├── MapView.jsx
│           ├── CafeList.jsx
│           ├── CafeCard.jsx       ← React.memo wrapped
│           ├── FilterPanel.jsx
│           ├── CafeDetailModal.jsx
│           ├── ReviewModal.jsx
│           ├── FavoritesPanel.jsx
│           ├── ToastContainer.jsx
│           ├── RecommendationPanel.jsx
│           ├── SearchBar.jsx
│           └── LoadingSpinner.jsx ← Includes SkeletonCard
│
└── server/                        ← Express backend
    ├── index.js                   ← Server entry, middleware chain
    ├── .env.example
    ├── config/db.js               ← Mongoose connection
    ├── cache/cacheService.js      ← NodeCache wrapper
    ├── models/
    │   ├── Favorite.js            ← Compound index {placeId, sessionId}
    │   └── Review.js              ← useCase enum, userName
    ├── routes/
    │   ├── cafes.js               ← Nearby, search, details, photo proxy
    │   ├── favorites.js
    │   ├── reviews.js
    │   └── savedLocations.js
    └── utils/
        ├── haversine.js           ← Distance in km
        └── scorer.js             ← PRD scoring formula
```

---

## Scoring Algorithm

Cafes are scored 0–100 for each mode:

| Factor | Study | Work | Chill |
|---|---|---|---|
| Rating | ×20 | ×25 | ×15 |
| Review count (capped) | ÷100, max 10pts | ÷50, max 15pts | ÷30, max 20pts |
| Price level | (3–P)×5 | P×3 | P×5 |
| Open now | +15 pts | +10 pts | +20 pts |

---

## Security Checklist

- [x] `GOOGLE_PLACES_API_KEY` in server `.env` only — never sent to browser
- [x] `VITE_GOOGLE_MAPS_API_KEY` has HTTP referrer restriction in Google Cloud
- [x] `MONGODB_URI` in server `.env` only
- [x] Both `.env` files in `.gitignore`
- [x] Only `.env.example` files (no real keys) committed
- [x] Photo proxy endpoint pipes images without exposing the API key
- [x] Global rate limit: 200 req/15min; Places routes: 20 req/min
- [x] Helmet security headers
- [x] Stack traces never sent to clients in production

---

## License

MIT

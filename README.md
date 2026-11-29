# VayuRaksha | Urban Air Quality Assistant (वायु रक्षा)

> An intelligent, full-stack web application designed for Indian cities during winter smog crises. Rather than functioning solely as an AQI gauge or chatbot, VayuRaksha transforms **live station pollutant data** into **personalized, actionable daily routines and defense strategies**, each citing real metrics vs. WHO benchmarks with quantified health and environmental impact.

---

## 🏗️ Architecture Overview

```text
                                  +-----------------------------+
                                  |      Browser Client         |
                                  |   React (Vite) + Plain CSS  |
                                  | Dynamic Atmospheric Canvas  |
                                  +--------------+--------------+
                                                 |
                       REST HTTP Requests        | (JSON, Device-ID)
                       (CORS Protected)          v
+---------------------------------------------------------------------------------------+
|                                Django REST Framework                                  |
|                                                                                       |
|   +-----------------------+   +------------------------+   +----------------------+   |
|   |    /api/aqi View      |   |    /api/advice View    |   |  /api/profile View   |   |
|   +-----------+-----------+   +-----------+------------+   +----------+-----------+   |
|               |                           |                           |               |
|               v                           v                           v               |
|       +---------------+           +---------------+           +---------------+       |
|       |  WAQI Client  |           | Advice Engine |           |  Rate Limiter |       |
|       | & Normalizer  |           | & WHO Checker |           |  (Token/IP)   |       |
|       +-------+-------+           +-------+-------+           +---------------+       |
|               |                           |                                           |
+---------------+---------------------------+-------------------------------------------+
                |                           |
     +----------v----------+       +--------v---------+        +------------------------+
     |   WAQI Live API     |       |   backend/llm.py |        |    MongoDB (Atlas)     |
     | (feed/geo / city)   |       | Swappable Engine |        | Collections:           |
     +---------------------+       +--------+---------+        | - aqi_readings (10m TTL|
                                            |                  | - advice_history       |
                               +------------+------------+     | - profiles             |
                               |            |            |     | (Resilient In-Memory   |
                               v            v            v     |  Fallback if offline)  |
                         [Google Gemini]  [Groq]   [OpenRouter]+------------------------+
```

---

## ⚡ Key Highlights

- **Dynamic Atmospheric Background**: Full-screen atmospheric rendering reacting live to 6 AQI tiers (0-50, 51-100, 101-150, 151-200, 201-300, 301+) with ambient sun dimming, moving smog layers, and an interactive particle/ember engine. Fully respects `prefers-reduced-motion`.
- **Verified Live Air Data**: Pulls directly from Central Pollution Control Board (CPCB) and State Pollution Control Boards via the WAQI feed API. Missing pollutants are strictly returned as `null`, never estimated.
- **Swappable LLM Architecture (`backend/llm.py`)**: Zero-code provider swapping between Google Gemini (`gemini-2.5-flash`), Groq (`llama-3.3-70b-versatile`), and OpenRouter via simple `.env` flags.
- **Strict Pydantic Validation & Fallback**: Validates every JSON response against a 3-5 item schema. On API downtime or missing keys, seamlessly switches to a rule-based engine computed directly from WHO limits without interrupting the user.
- **Resilient MongoDB Layer**: Automatic TTL index (10-minute cache) on `aqi_readings`. If MongoDB is offline, it safely falls back to a thread-safe in-memory store with warning logs.
- **Privacy-First**: No login required. Anonymous client `device_id` generated in browser `localStorage`.

---

## 📁 Repository Structure

```text
├── docker-compose.yml          # Container configuration for Mongo:7
├── render.yaml                 # Infrastructure deployment config for Render
├── README.md
├── backend/
│   ├── .env                    # Secrets & config (pre-filled dev defaults)
│   ├── .env.example
│   ├── requirements.txt
│   ├── manage.py
│   ├── llm.py                  # Swappable LLM provider module (Gemini, Groq, OpenRouter)
│   ├── config/
│   │   ├── settings.py         # Django settings (WhiteNoise, CORS, SQLite internals)
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   ├── api/
│   │   ├── mongo.py            # PyMongo direct connection, indexes, and in-memory fallback
│   │   ├── waqi.py             # WAQI API integration, caching & pollutant normalizer
│   │   ├── advice.py           # Pydantic schema validator, prompts & rule-based engine
│   │   ├── rate_limit.py       # Sliding-window rate limiter
│   │   ├── views.py            # DRF endpoints
│   │   └── urls.py
│   └── tests/
│       ├── test_waqi_normalizer.py
│       ├── test_advice_schema.py
│       └── test_llm_switch.py
└── frontend/
    ├── .env                    # Frontend endpoint config
    ├── .env.example
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css           # Glassmorphism design system & animations
        ├── utils/
        │   └── aqiUtils.js     # AQI bands, WHO thresholds & time formatting
        ├── services/
        │   ├── api.js          # Backend API client
        │   └── storage.js      # Anonymous device-ID & preferences store
        └── components/
            ├── AtmosphereBackground.jsx   # 6-tier canvas & CSS atmosphere
            ├── AtmosphereBackground.css
            ├── Header.jsx
            ├── LocationSelector.jsx       # GPS locate + city quick-picks
            ├── PersonaSelector.jsx        # 5 tailored persona cards
            ├── AQIHero.jsx                # Giant animated score & CPCB credit
            ├── PollutantGauges.jsx        # PM2.5 / PM10 mini-gauges vs WHO
            ├── RiskBanner.jsx
            ├── AdviceTabs.jsx             # Routine, Indoor Hacks, Alternatives
            ├── RecommendationCard.jsx     # Expandable card: Action, Why, Impact
            ├── MaskGuideCard.jsx          # N95 / FFP2 advisory
            ├── WhatsAppShare.jsx          # One-click wa.me share builder
            ├── HistoryDrawer.jsx          # Recent 10 advice entries
            └── SkeletonLoader.jsx
```

---

## ⚙️ Environment Variables

### Backend (`/backend/.env`)

| Variable | Description | Default / Example |
|---|---|---|
| `WAQI_TOKEN` | API Token from [WAQI Data Platform](https://aqicn.org/data-platform/token/) | *(Add your free token)* |
| `LLM_PROVIDER` | Swappable provider: `gemini`, `groq`, or `openrouter` | `gemini` |
| `LLM_API_KEY` | API key for the chosen LLM provider | *(Add your key)* |
| `LLM_MODEL` | Target model name | `gemini-2.5-flash` |
| `MONGODB_URI` | Mongo connection string | `mongodb://localhost:27017` |
| `MONGODB_DB` | Mongo database name | `air_quality_assistant` |
| `DJANGO_SECRET_KEY` | Django cryptographic secret | *Auto-generated dev key* |
| `DEBUG` | Enable debug mode and CORS open dev | `True` |
| `ALLOWED_ORIGINS` | Permitted client origins | `http://localhost:5173` |

### Frontend (`/frontend/.env`)

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Base URL pointing to the Django backend | `http://localhost:8000` |
| `VITE_AQI_SOURCE` | Active air quality data provider adapter (`backend_waqi_openmeteo` / `waqi` / `cpcb` / `openaq`) | `backend_waqi_openmeteo` |

#### 🔄 Where to Swap the Air Quality Data Source
All pollution data fetching, hourly forecasting, and pollutant normalizations are consolidated into a single adapter:
👉 **`frontend/src/services/dataAdapter.js`**

- **To swap the API source:** Simply update `CURRENT_SOURCE_PROVIDER` at the top of [dataAdapter.js](file:///c:/Users/bajaj/OneDrive/Documents/google%20prompt%20wars%20-6/frontend/src/services/dataAdapter.js) or pass the `VITE_AQI_SOURCE` environment variable.
- Supported adapter targets:
  - `backend_waqi_openmeteo`: Uses the local/hosted Django `/api/aqi` & `/api/timeline` engine (WAQI live station feed + Copernicus CAMS dispersion model).
  - `waqi`: Connects directly to the WAQI JSON feed API (`https://api.waqi.info/feed/`).
  - `cpcb`: Central Pollution Control Board (CPCB) station feed.
  - `openaq`: OpenAQ v2 REST endpoints.
- If any external provider experiences downtime or missing sensors, `dataAdapter.js` automatically applies safe NAAQS limits and generates a resilient fallback so the UI never crashes.

---

## 🚀 Setup & Installation

### 1. MongoDB (Docker or Local)

To spin up MongoDB 7 via Docker Compose:
```bash
docker compose up -d
```
*Note: If MongoDB is not running, the application automatically runs on its in-memory storage fallback without crashing.*

### 2. Backend Setup (Django + DRF)

```bash
cd backend

# (Optional) Activate your virtual environment
# python -m venv venv
# source venv/bin/activate (or venv\Scripts\activate on Windows)

# Install dependencies
pip install -r requirements.txt

# Run internal migrations (SQLite internal tables for sessions/auth)
python manage.py migrate

# Start the Django development server
python manage.py runserver 0.0.0.0:8000
```
Backend will be available at `http://localhost:8000`.

### 3. Frontend Setup (React + Vite)

```bash
cd frontend

# Install packages
npm install

# Start Vite dev server
npm run dev
```
Frontend will be available at `http://localhost:5173`.

---

## 🧪 Running Automated Tests

Run the test suite verifying the AQI normalizer, Pydantic advice schema validator, and swappable LLM provider layer:

```bash
cd backend
python -m pytest tests/ -v
```

All 11 test cases will execute:
- `test_normalize_waqi_data_complete`: Validates field normalization and ISO timestamps.
- `test_normalize_waqi_data_missing_pollutants_are_null`: Confirms missing fields remain `null`.
- `test_advice_schema_valid`: Validates 3-5 item contract and schema constraints.
- `test_advice_schema_rejects_under_3_items`: Checks Pydantic error triggers.
- `test_fallback_advice_generator`: Checks deterministic WHO-based fallback generation.
- `test_llm_switch`: Verifies seamless switching between Gemini, Groq, and OpenRouter with mock payloads.

---

## 📡 API Documentation

### 1. Health Check
- **Endpoint**: `GET /api/health`
- **Response**:
```json
{
  "status": "healthy",
  "timestamp": "2026-11-28T08:14:10Z",
  "database": { "type": "mongodb", "connected": true },
  "llm": { "provider": "gemini", "model": "gemini-2.5-flash", "api_key_configured": true },
  "waqi": { "token_configured": true }
}
```

### 2. Fetch Live Air Quality
- **Endpoint**: `GET /api/aqi?city=delhi` OR `GET /api/aqi?lat=28.6139&lng=77.2090`
- **Cache**: 10-minute TTL in MongoDB collection `aqi_readings`.
- **Response**:
```json
{
  "station_name": "Anand Vihar, Delhi, India",
  "aqi": 342,
  "dominant_pollutant": "pm25",
  "pm25": 284.5,
  "pm10": 395.0,
  "no2": 68.2,
  "o3": 24.1,
  "so2": 18.5,
  "co": 14.2,
  "temperature": 19.5,
  "humidity": 68.0,
  "wind": 1.2,
  "updated_at": "2026-11-28T13:00:00+05:30",
  "source_name": "CPCB - Central Pollution Control Board India",
  "source_url": "https://cpcb.nic.in"
}
```

### 3. Generate Personalized Advice Plan
- **Endpoint**: `POST /api/advice`
- **Headers**: `X-Device-Id: <anonymous-device-id>`
- **Request Body**:
```json
{
  "city": "Delhi",
  "persona": "daily_commuter",
  "language": "en",
  "device_id": "dev_39a84f"
}
```
- **Response**:
```json
{
  "aqi_data": { "...live pollutant data..." },
  "advice": {
    "risk_summary": "High risk of airway irritation during morning commute at AQI 342.",
    "risk_level": "hazardous",
    "daily_routine": [
      {
        "title": "Reschedule Peak Exposure Hours",
        "action": "Shift morning transit to after 11:30 AM when inversion lifts.",
        "why": "Live PM2.5 is 284.5 µg/m³, which is about 19x the WHO guideline (15 µg/m³).",
        "impact": "Reduces acute airway inflammation and particulate load by 40-50%."
      }
    ],
    "indoor_air": [ ... ],
    "sustainable_alternatives": [ ... ],
    "mask_guide": {
      "recommended": "N95 / FFP2 Respirator",
      "why": "Fine particulate is 19x above safe thresholds."
    },
    "is_fallback": false,
    "fallback_notice": null
  }
}
```

### 4. User Profiles
- **Endpoint**: `POST /api/profile`
  - Body: `{"device_id": "...", "persona": "daily_commuter", "city": "Delhi", "language": "en"}`
- **Endpoint**: `GET /api/profile/<device_id>`

### 5. Advice History
- **Endpoint**: `GET /api/history?device_id=<device_id>`
  - Returns the last 10 advice generations for this device.

---

## 🤖 Gen AI Usage

- **LLM Engine**: Generative AI powers the recommendation pipeline in `backend/api/advice.py` via `/backend/llm.py`.
- **Configured Provider**: **Google Gemini** (`gemini-2.5-flash`), running with strict JSON response mode (`response_mime_type: "application/json"`).
- **Zero-Code Swapping**: Switching to **Groq** (`llama-3.3-70b-versatile`) or **OpenRouter** requires only changing `LLM_PROVIDER` in `backend/.env`.
- **Strict Grounding Rules**: The system prompt prohibits hallucination or estimation of AQI numbers; every "Why" must cite live readings and contrast them against WHO 24-hour guidelines (15 µg/m³ for PM2.5; 45 µg/m³ for PM10). Health claims are strictly hedged ("may help", "can reduce").
- **Assisted Engineering**: Architecture design, Pydantic validation schemas, dynamic atmospheric CSS engine, and test harness developed with assistance from **Google Antigravity**.

---

## 🌐 Production Deployment Guide

### Backend on Render
1. Push this repository to GitHub/GitLab.
2. In the Render Dashboard, create a **New Blueprint** and select your repository.
3. Render reads `render.yaml` automatically:
   - Sets up Python 3.12, runs `pip install -r requirements.txt`, `collectstatic`, and `migrate`.
   - Starts Gunicorn: `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`.
4. In the Render service settings, fill in your production `WAQI_TOKEN`, `LLM_API_KEY`, and `MONGODB_URI` (e.g. MongoDB Atlas connection string).

### Frontend on Vercel or Netlify
1. Connect the repository to Vercel or Netlify.
2. Set the **Root Directory** to `frontend`.
3. Set the **Build Command** to `npm run build`.
4. Set the **Output Directory** to `dist`.
5. Add the Environment Variable:
   - `VITE_API_URL`: `https://your-backend-app.onrender.com`
6. Deploy!

---

## 🔒 Security & Code Review Hardening

- **Zero Hardcoded Secrets**: All API tokens (`WAQI_TOKEN`, `LLM_API_KEY`, `DJANGO_SECRET_KEY`) reside exclusively in environment variables (`.env`, gitignored). Frontend makes zero direct third-party API calls with secret keys; all live station requests proxy securely through Django DRF endpoints (`/api/aqi`, `/api/advice`, `/api/timeline`).
- **Input Sanitization & Validation**:
  - Location input is strictly sanitized and validated (`utils/sanitizer.js`): trimmed, capped at 80 characters, and restricted to letters (Latin and Devanagari), spaces, commas, and hyphens.
  - HTML tags and script injection characters are stripped. No `innerHTML` or `dangerouslySetInnerHTML` is used anywhere in the codebase.
- **Strict Response Schema & Type Guards**: Every backend and adapter payload validates finite numbers and presence of required fields (`dataAdapter.validateAqiPayload`). Fallbacks guarantee safe rendering on malformed or down external feeds.
- **Privacy & Geolocation**:
  - Raw GPS coordinates are never stored in `localStorage` or leaked in share cards (`ShareCardModal` sanitizes location to city name only).
  - Browser geolocation failures (denied, timeout, unavailable) are caught gracefully with localized user guidance.
- **Content-Security-Policy**: Enforced via meta tag in `frontend/index.html` preventing unauthorized scripts, framing, and content exfiltration.
- **Safe LocalStorage**: Restricted strictly to theme (`vayuraksha_theme`), language (`vayuraksha_lang`), and date-keyed checklist state (`vayuraksha_chk_...`), fully guarded in `try/catch` to support private/incognito browsing.

---

## 🧪 Testing Suite (Vitest + React Testing Library)

The application includes a comprehensive test suite covering core business logic, safety constraints, edge boundaries, and UI components.

### Running Tests

```bash
cd frontend

# Run complete test suite once
npm test

# Run tests in watch mode during development
npm run test:watch
```

### Test Coverage Highlights
- **NAQI Boundaries (`src/test/aqi.test.js`)**: Tests all 6 Indian National AQI bands (0-50 Good, 51-100 Satisfactory, 101-200 Moderate, 201-300 Poor, 301-400 Very Poor, 401+ Severe), color hex contracts, and negative/out-of-bounds safety.
- **Scale Bar Marker Percent (`src/test/aqi.test.js`)**: Tests piecewise linear interpolation mapping AQI values across the 6 scale ticks to exact percentage positions (0 to 100%).
- **Input Sanitizer (`src/test/sanitizer.test.js`)**: Tests whitespace trimming, 80-char truncation, XSS/tag stripping, Devanagari/Hindi character support, and character whitelist validation.
- **Diurnal Forecast Estimator (`src/test/forecast.test.js`)**: Verifies that 24-hour estimated diurnal profiles are non-flat (>= 20% diurnal spread), computes valid cleanest and worst exposure windows, and ensures Day 1 average matches the dashboard AQI.
- **Checklist Daily Reset (`src/test/checklist.test.js`)**: Tests localStorage persistence of checked items and verifies automatic reset when date changes (`isChecklistExpired`).
- **Location State & Caching (`src/test/location.test.js`)**: Tests city registry resolution, safe fallback coordinates for arbitrary queries, and 10-minute cache key generation.
- **Dashboard Card Component Render (`src/test/dashboardCard.test.jsx`)**: Verifies rendering of the large AQI number, NAQI category pill, pollutant sub-metrics, and accessible refresh icon button.


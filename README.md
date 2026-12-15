# HarvestShare — Food Waste Management System

HarvestShare is a responsive, three-role web platform connecting surplus food donors (restaurants, hotels, wedding/function halls, and event organizers) with verified recipients (NGOs, charitable organizations, and individuals), moderated by platform administrators.

## Technology Stack

- **Frontend**: React 18, Vite, JavaScript, Tailwind CSS, React Router, Lucide React
- **Photo Storage (Frontend Stage)**: IndexedDB Blob persistence (`imageStorageService.js`, up to 5 photos per donation, JPG/JPEG/PNG/WebP up to 5 MB each, drag-and-drop + duplicate detection), paired with a FastAPI multipart upload endpoint (`POST /api/donations/{id}/images`)
- **Maps & Location (100% Free & Open Source)**: Leaflet, React Leaflet, OpenStreetMap tiles, Nominatim geocoding, OSRM routing, and Browser Geolocation API — **no API keys or billing required**
- **State & Persistence (Current Stage)**: React Context + `localStorage` metadata synchronization with pre-populated sample data
- **Backend (Prepared for Future Integration)**: Python + FastAPI + Pydantic v2

## Project Structure

```text
Food-Waste-Management-System/
├── frontend/
│   ├── .env.example
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   └── maps/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   ├── donor/
│   │   │   └── recipient/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   └── requirements.txt
└── README.md
```

## Demo Login Credentials

> **Security Note:** Demonstration authentication uses browser-local hashed credentials for evaluation only and is not production authentication.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Donor** | `donor@demo.com` | `donor123` |
| **Admin** | `admin@demo.com` | `admin123` |
| **Recipient** | `recipient@demo.com` | `recipient123` |

## OpenStreetMap Configuration (Optional)

HarvestShare works out of the box with zero API keys. Optional environment overrides are documented in `frontend/.env.example`:

- `VITE_OSM_TILE_URL`: Defaults to `https://tile.openstreetmap.org/{z}/{x}/{y}.png`. You can swap in any compliant tile provider URL later.
- `VITE_OSM_ATTRIBUTION`: Attribution text displayed on Leaflet maps.
- `VITE_OSRM_BASE_URL`: Defaults to `https://router.project-osrm.org` for development/testing routes.

### Public Service Usage Notes

- **Nominatim**: Search queries are debounced (`900ms`), rate-limited (`1.1s` between requests), and cached in memory to respect public usage limits. Manual address entry and map clicking always remain available if search is unavailable.
- **OSRM**: Uses the public OSRM demonstration server for development/testing. If the routing service is unavailable, the UI informs the user honestly without fabricating routes and provides external OpenStreetMap and Google Maps navigation links as fallbacks.
- **OpenStreetMap Tiles**: Proper attribution is displayed and tiles are loaded on demand without bulk prefetching.

## Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

The application runs at `http://localhost:5173`.

## Running the FastAPI Backend (Prepared API Structure)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Interactive API documentation is available at `http://localhost:8000/docs`.

## Core Workflow Verified

1. **Donor** signs in, enters food name, category, quantity + unit, preparation time, collection deadline, uploads up to 5 food photographs (stored as Blobs in IndexedDB), pins the pickup location on OpenStreetMap (defaulting to Hyderabad `17.3850, 78.4867`), confirms the preview, and submits.
2. **Admin** inspects the submission in **Pending Approvals** (hidden from recipients until approved), reviews all uploaded photos and the OpenStreetMap marker, verifies the coordinates, and approves or rejects with a mandatory reason.
3. **Recipient** discovers approved donations via **List View** or **Map View**, searches by food name, city, area, or PIN code, sorts listings, inspects photos and remaining quantity, requests up to the available quantity, and gets OSRM / OpenStreetMap directions.
4. **Donor** and **Admin** view the collection request, schedule pickup, and mark it **Collected**, updating remaining availability/status across all roles and moving completed items to the recipient's **Collection History**.

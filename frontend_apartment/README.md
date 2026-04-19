# StayLuxe Frontend

Separate React frontend for the Django vacation-rental backend.

## Run locally

1. Start the Django backend on `http://127.0.0.1:8000`
2. In this `frontend` folder run:

```bash
npm install
npm run dev
```

The Vite dev server proxies `/api` and `/media` to Django, so listing data and listing images can load without extra CORS setup during development.

# Password Manager — Frontend (Vite + React)

The **Vite app lives in this `Frontend` folder** (not a subfolder). Run everything from here.

## Setup

```bash
cd Frontend
npm install
```

## Development

```bash
npm run dev
```

Open **http://localhost:5173/** (Vite default).

The UI calls the API at **http://127.0.0.1:8000**. Start the backend from `../Backend` first:

```bash
cd ../Backend
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

## Build

```bash
npm run build
npm run preview   # optional: test production build locally
```

## Project layout

| Path | Purpose |
|------|---------|
| `src/App.jsx` | Main password manager UI |
| `src/App.css` | Styles |
| `src/main.jsx` | React entry |
| `vite.config.js` | Vite + React plugin |
| `public/` | Static assets (favicon, etc.) |

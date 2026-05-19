# Password Manager

Full-stack app: **FastAPI + MongoDB** backend and **Vite + React** frontend.

## Structure

```
password manager/
├── Backend/          # API (uvicorn main:app)
│   ├── main.py
│   └── Auth/
└── Frontend/         # Vite + React (run npm from here)
    ├── package.json
    ├── vite.config.js
    └── src/
```

## Run locally

**1. MongoDB** on `localhost:27017`

**2. Backend**

```bash
cd Backend
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

API docs: http://127.0.0.1:8000/docs

**3. Frontend**

```bash
cd Frontend
npm install
npm run dev
```

App: http://localhost:5173/

See `Frontend/README.md` for frontend-only details.

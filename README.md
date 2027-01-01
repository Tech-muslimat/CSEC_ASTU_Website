# CSEC ASTU Website

A Next.js website and separate API for CSEC ASTU at Adama Science and Technology University.

## Structure

- `frontend/`: Next.js App Router, TypeScript, and Tailwind CSS
- `backend/`: Express TypeScript API

## Frontend

```powershell
cd frontend
copy .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

## Backend

```powershell
cd backend
copy .env.example .env
npm install
npm run dev
```

The API is available at `http://localhost:4000/api/health`.

## Build checks

```powershell
cd frontend
npm run lint
npm run build

cd ../backend
npm run build
```

# STYLESTORE Production Deployment Guide

This guide covers deploying the **STYLESTORE** monorepo in a production setup:
- **Backend API (`back/`)**: Deployed as a Web Service on **Render** (Node.js) or any Ubuntu/VPS server.
- **Frontend SPA (`front/`)**: Deployed as a Static Site on **Vercel** (or Render Static Site).
- **Database**: **MongoDB Atlas** (Managed Cloud Database).

---

## 1. Backend Deployment on Render / VPS (`back/`)

### Option A: Using `render.yaml` (Blueprint)
1. Push this repository to GitHub/GitLab.
2. In the Render Dashboard, click **New +** > **Blueprint**.
3. Connect your repository. Render will automatically detect `render.yaml` and configure the `stylestore-api` service.
4. Fill in the required environment variables prompted by Render.

### Option B: Manual Web Service Setup (Render or VPS)
1. In Render Dashboard, click **New +** > **Web Service**.
2. Connect your Git repository.
3. Configure the following settings:
   - **Name:** `stylestore-api`
   - **Root Directory:** `back`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`

### Backend Environment Variables (`Render`)

| Variable Name | Required | Description | Example / Note |
|---|---|---|---|
| `NODE_ENV` | Yes | Node environment | `production` |
| `PORT` | Yes | HTTP server port | `5000` (Render dynamically assigns this) |
| `MONGO_URI` | Yes | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster0.mongodb.net/stylestore?retryWrites=true&w=majority` |
| `JWT_SECRET` | Yes | Secret key for access tokens | Random string (e.g. `openssl rand -hex 32`) |
| `JWT_REFRESH_SECRET` | Yes | Secret key for refresh tokens | Random string (e.g. `openssl rand -hex 32`) |
| `CLIENT_URL` | Yes | Allowed frontend origin(s) for CORS | `https://your-stylestore.vercel.app` (supports comma-separated URLs) |
| `TELEGRAM_BOT_TOKEN` | Optional | Telegram Bot token for admin alerts | `123456789:ABCdef...` (BotFather bergan token) |
| `TELEGRAM_ADMIN_CHAT_ID` | Optional | Admin chat ID to receive alerts | `123456789` (sizning chat ID) |

---

## 2. Frontend Deployment on Vercel (`front/`)

1. In the Vercel Dashboard, click **Add New...** > **Project**.
2. Import the `stylestore` repository.
3. Configure Project Settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** Click `Edit` and select `front`
   - **Build Command:** `npm run build` (or `vite build`)
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
4. Add the following Environment Variable:

| Variable Name | Value | Description |
|---|---|---|
| `VITE_API_URL` | `https://stylestore-api.onrender.com/api` | Full URL to your deployed Render/VPS backend API |

5. Deploy! Vercel automatically uses `/front/vercel.json` to route all SPA routes (`/catalog`, `/checkout`, `/admin/login`, etc.) cleanly to `/index.html` without 404 errors on browser refresh.

*(Note: For Render Static Sites or Netlify, `/front/public/_redirects` is also included for full SPA redirection support).*

---

## 3. Database Seeding (Production Initial Setup)

To seed your MongoDB Atlas database with default categories, initial products, branches, and admin credentials:

From your local machine or Render Shell:
```bash
cd back
MONGO_URI="your_mongodb_atlas_uri" node seed.js
```

Default credentials seeded:
- **Super Admin:** `admin@stylestore.uz` / `Admin123!`
- **Branch Manager:** `branch@stylestore.uz` / `Branch123!`
- **Warehouse Manager:** `warehouse@stylestore.uz` / `Warehouse123!`
- **Customer:** `customer@stylestore.uz` / `Customer123!`

---

## 4. Local Development Verification

To run both services locally:
```bash
# Terminal 1: Backend
cd back
npm install
npm run dev

# Terminal 2: Frontend
cd front
npm install
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`
- Health Check: `http://localhost:5000/api/health`

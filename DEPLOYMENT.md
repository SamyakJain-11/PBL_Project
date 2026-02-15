# Deployment Guide

This guide details how to deploy the **Frontend** to Vercel and the **Backend** to Render or Railway.

## Prerequisites
1. Push your code to a **GitHub repository**.
2. Ensure `frontend` and `backend` are in the root of the repo.

---

## 1. Backend Deployment (Render or Railway)

The backend must be deployed first to get the **API URL**.

### Option A: Render (Recommended)

1. **Sign Up/Login**: Go to [dashboard.render.com](https://dashboard.render.com/).
2. **New Web Service**: Click "New +" -> "Web Service".
3. **Connect Repo**: Select your GitHub repository.
4. **Configuration**:
   - **Name**: `scriptai-backend` (or similar)
   - **Root Directory**: `backend` (Important!)
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. **Environment Variables**:
   - Add `PYTHON_VERSION`: `3.9.0` (Optional, to match local)
6. **Deploy**: Click "Create Web Service".
7. **Copy URL**: Once deployed, copy the URL (e.g., `https://scriptai-backend.onrender.com`).

### Option B: Railway

1. **Sign Up/Login**: Go to [railway.app](https://railway.app/).
2. **New Project**: Click "New Project" -> "Deploy from GitHub repo".
3. **Select Repo**: Choose your repository.
4. **Configure Service**:
   - Click on the imported service card.
   - Go to **Settings** -> **Root Directory** -> set to `backend`.
   - Go to **Variables** -> Add `PORT` = `8000`.
   - Go to **Settings** -> **Networking** -> Generate Domain.
5. **Build & Deploy**: Railway often auto-detects `requirements.txt` and `Procfile` (if present) or uses standard Python buildpacks.
   - *Tip*: If it fails, create a `Procfile` in `backend/` with content: `web: uvicorn main:app --host 0.0.0.0 --port $PORT`.

---

## 2. Frontend Deployment (Vercel)

1. **Sign Up/Login**: Go to [vercel.com](https://vercel.com/).
2. **Add New Project**: Click "Add New..." -> "Project".
3. **Import Repo**: Select your GitHub repository.
4. **Project Configuration**:
   - **Framework Preset**: Next.js (Should auto-detect).
   - **Root Directory**: Click "Edit" and select `frontend`.
5. **Environment Variables**:
   - Expand "Environment Variables".
   - Key: `NEXT_PUBLIC_API_URL`
   - Value: The **Backend URL** from Step 1 (e.g., `https://scriptai-backend.onrender.com`).
     - *Note*: Do not add a trailing slash `/`.
6. **Deploy**: Click "Deploy".
7. **Verify**: Vercel will build and assign a domain (e.g., `scriptai.vercel.app`). Open it and test the upload functionality.

---

## Troubleshooting

- **CORS Errors**: If the frontend cannot talk to the backend:
  - Go to your **Backend Code** (`backend/main.py`).
  - Update `allow_origins` in `CORSMiddleware` to include your new Vercel domain (e.g., `https://scriptai.vercel.app`).
  - Commit and push changes. The backend will auto-redeploy.
- **Image Upload Failures**:
  - Render/free tier spins down after inactivity. The first request might take 50+ seconds.
  - Ensure the backend has write permissions to `dataset/` folder (ephemeral file systems on Render/Vercel mean uploaded images **will disappear** on redeploy/restart).
  - **Production Tip**: For persistent storage, update `backend/main.py` to upload images to AWS S3 or Cloudinary instead of local disk.

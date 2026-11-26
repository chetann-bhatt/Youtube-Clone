# 🚀 YouTube Clone Full-Stack Deployment Guide (100% FREE)

This guide walks you through deploying your YouTube Clone with **Cloud Video Storage**, **MongoDB Database**, **Node.js Express Backend**, and **React Frontend** without paying a single rupee.

---

## 🏗️ Architecture Overview

```mermaid
flowchart TD
    User["User Browser"] -->|1. Visits Website| Vercel["Vercel (React Frontend)"]
    User -->|2. Uploads Video .mp4| Backend["Render.com (Node.js & Express API)"]
    Backend -->|3. Stores MP4 file| Cloudinary["Cloudinary (25GB Free Video Cloud)"]
    Backend -->|4. Saves Video Info & User Data| MongoDB["MongoDB Atlas (Free 512MB Cluster)"]
```

---

## 1️⃣ Step 1: Free Cloudinary Video Storage Setup (2 Minutes)

Cloudinary stores your `.mp4` video files and generates streaming URLs and thumbnail images automatically.

1. Go to [https://cloudinary.com](https://cloudinary.com) and click **Sign Up for Free**.
2. Once logged in to the dashboard, copy these 3 credentials:
   - **Cloud Name** (e.g., `dy8x9abc`)
   - **API Key** (e.g., `182746192837461`)
   - **API Secret** (e.g., `abcdef123456789`)
3. Open `server/.env` and paste them:
   ```env
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

---

## 2️⃣ Step 2: Free MongoDB Database Setup (3 Minutes)

1. Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and create a free account.
2. Click **Create a Deployment** and choose the **M0 FREE** tier.
3. In **Database Access**, create a user (Username & Password).
4. In **Network Access**, click **Add IP Address** -> Select **Allow Access From Anywhere (`0.0.0.0/0`)**.
5. Click **Connect** -> **Drivers** -> Copy your connection string:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/youtube_clone?retryWrites=true&w=majority
   ```
6. Paste it into `server/.env`.

---

## 3️⃣ Step 3: Deploy Backend on Render.com (100% FREE)

1. Push this project to your GitHub repository.
2. Sign in to [https://render.com](https://render.com) with GitHub.
3. Click **New +** -> **Web Service**.
4. Select your GitHub repository.
5. Set the following settings:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node src/server.js`
   - **Instance Type**: `Free`
6. Under **Environment Variables**, add:
   - `PORT` = `5000`
   - `MONGO_URI` = *(Your MongoDB Atlas URL)*
   - `CLOUDINARY_CLOUD_NAME` = *(Your Cloud Name)*
   - `CLOUDINARY_API_KEY` = *(Your Cloudinary Key)*
   - `CLOUDINARY_API_SECRET` = *(Your Cloudinary Secret)*
   - `JWT_SECRET` = `your_jwt_secret_key`
7. Click **Create Web Service**. Render will deploy your backend and give you a free live URL:  
   👉 `https://your-backend.onrender.com`

---

## 4️⃣ Step 4: Deploy Frontend on Vercel (100% FREE)

1. Sign in to [https://vercel.com](https://vercel.com) with GitHub.
2. Click **Add New** -> **Project**.
3. Select your repository.
4. Set:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `./` (Root)
5. Under **Environment Variables**, add:
   - `VITE_API_BASE_URL` = `https://your-backend.onrender.com/api`
6. Click **Deploy**.
7. Vercel will build and give you a live HTTPS domain in under 30 seconds:  
   👉 `https://your-youtube-clone.vercel.app`

---

## 💻 Local Development (Running on your laptop)

To run both frontend and backend locally at the same time:

### Terminal 1: Backend
```bash
cd server
npm install
node src/server.js
```
Runs at: `http://localhost:5000` (Health check at `http://localhost:5000/api/health`)

### Terminal 2: Frontend
```bash
npm run dev
```
Runs at: `http://localhost:5173`

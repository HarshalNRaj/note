# The 12:00 Time Capsule — Setup & Customization Guide

This project runs live as a full-stack **React + Vite + Express + SQLite** application (in `server.ts` and `src/`), and also includes a companion **Python Flask + SQLite** backend inside `flask_backend/` if you want to run a separate Flask API locally on Windows.

---

## 1. Live App — Adding Photos & Editing Friends (No Code Required)

1. Open the app and click **Creator** (top right) or **Creator Preview & Friend Manager** (footer).
2. On first run, choose a Creator Password (or set `CAPSULE_ADMIN_PASSWORD` in your environment secrets).
3. Inside **Creator Studio** you can:
   - Click **Preview Unlock** to watch the midnight fireworks unlock animation and read every letter right now (public visitors remain locked until **January 1, 2027, 12:00 AM IST**).
   - Click any friend (including **Vishrutha**, pre-loaded with your full letter signed **Harshal N Raj**) to edit their name, caption, quote, letter, star color, and constellation coordinates.
   - Click **Upload** to replace placeholder images with real JPG, PNG, or WebP photographs (saved safely under `data/uploads/`).
   - Click **Add Friend** to add new stars to the constellation.

---

## 2. Running Locally on Windows PowerShell

### Live React + Node SQLite Server (Recommended)
```powershell
npm install
npm run dev
```
Open `http://localhost:3000`.

### Optional Companion Python Flask Backend
```powershell
cd flask_backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```
The Flask API starts on `http://localhost:5000` with SQLite stored in `flask_backend/database.db` and `Asia/Kolkata` timezone validation via `tzdata`.

---

## 3. Sharing With Friends Before Midnight (WhatsApp / Instagram)

1. Click **Publish / Share** in AI Studio to get your public URL (e.g. `https://...run.app`).
2. Send that link to your friends on WhatsApp or Instagram.
3. Before **January 1, 2027, 12:00 AM IST**, they will see the animated midnight countdown and locked capsule envelope.
4. At exact midnight IST, the backend unlocks all letters and the landing page transforms automatically with fireworks, constellation stars, Polaroid memories, and sealed handwritten letters.

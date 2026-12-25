# KrishiVikas (AgroSmart) – Smart Agriculture & Farmer Advisory Platform

**KrishiVikas** is a full-stack web application built with **React.js (Vite)**, **Python Django**, and **Django REST Framework (DRF)** where farmers can manage standing crops, inspect regional weather forecasts and advisories, identify crop diseases via image upload, calculate fertilizer dosages, track APMC Mandi prices, check government scheme eligibility, budget seasonal farm expenses/profits, and receive personalized farming recommendations.

---

## Core Modules & Features

1. **Authentication, Security & Role-Based Access (`accounts`)**
   - Separate registration workflows for **Farmers** (`/register`) and **Agricultural Officers** (`/register-officer`).
   - JWT authentication (`SimpleJWT`) with refresh-token rotation and blacklisting on logout.
   - Strong password complexity validation (minimum 8 characters, uppercase, lowercase, digit, special character) + confirmation matching.
   - Email verification (`/verify-email`), Forgot Password (`/forgot-password`), Reset Password (`/reset-password`), Change Password, and Role-based Profile Management (`/profile`).
   - DRF rate throttling (`anon`, `user`, `auth`), CORS/CSRF protection, Django ORM parameterized queries, and strict 5MB image upload validation via Pillow.
2. **Crop Selection & Cultivation Guidance (`crops`)**
   - Searchable crop catalog (`/crops`) with season, soil, irrigation, climate, and stage-by-stage lifecycle guidance (`/crops/:id`).
   - **My Active Crops** (`/my-crops`): Farmers log plots and sowing dates; the backend dynamically computes days since sowing and resolves the current growth stage (`CultivationStage`).
3. **Weather Forecast & Agro Advisories (`advisory`)**
   - 5-day regional weather outlook (`/weather`) paired with automated agro-meteorological impact directives and official officer alert broadcasts.
4. **Crop Disease Identification (`disease_detection`)**
   - Image upload diagnostic tool (`/disease-detection`) with mime/size validation, confidence scoring, symptom breakdown, immediate interventions, organic remedies, chemical controls, and authenticated scan history.
5. **Fertilizer & Pesticide Guide + NPK Calculator (`fertilizers`)**
   - Searchable directory of fertilizers and crop protection products (`/fertilizers`) plus an interactive NPK dosage calculator converting nutrient targets into 50kg commercial Urea, DAP, and MOP bag counts with split schedules.
6. **Mandi Market Price Tracking (`market`)**
   - Real-time APMC Mandi price board (`/market-prices`) with state/district/commodity filtering, daily percentage trend indicators, commodity summaries, and personal farmer watchlists.
7. **Government Schemes & Eligibility Checker (`schemes`)**
   - Curated Central and State agricultural schemes directory (`/schemes`) with an interactive eligibility evaluator based on land size and state.
8. **Farming Expense & Net Profit Calculator (`calculator`)**
   - Comprehensive seasonal cost-benefit analyzer (`/calculator`) covering seeds, land prep, fertilizer, pesticide, irrigation, labor, machinery, transport, subsidies, yield, ROI %, net profit, and saved budget history.
9. **Unique Feature: Personalized Farming Recommendations Engine (`recommendations`)**
   - Synthesizes **crop growth stage + location (state/district) + season + soil type + weather** (`/recommendations`) into prioritized weekly urgent actions, nutrient/irrigation directives, and pest vigilance alerts.
10. **Officer / Admin Management Portal (`AdminDashboard`)**
    - Platform metrics overview, farmer directory search & account status management, advisory broadcasting, and Mandi rate publishing (`/admin-dashboard`).

---

## Tech Stack

- **Frontend**: React 19, React Router DOM 7, Axios (JWT interceptors + auto-refresh), Lucide React, Custom CSS3 responsive design system, Vite 8.
- **Backend**: Python 3.12, Django 6.1, Django REST Framework 3.18, SimpleJWT 5.5, django-cors-headers, Pillow, WhiteNoise, `dj-database-url`.
- **Database**: SQLite (zero-config local default), PostgreSQL, and MySQL supported via `DATABASE_URL` plus standalone SQL schemas in `database/`.

---

## Project Structure

```text
genaiproject/
├── backend/
│   ├── accounts/            # Custom User, FarmerProfile, OfficerProfile, Auth & Admin APIs
│   ├── advisory/            # Weather forecast engine & AgriculturalAdvisory alerts
│   ├── calculator/          # FarmBudget model & ROI computation APIs
│   ├── config/              # Django settings, root URLs, WSGI/ASGI
│   ├── crops/               # Crop catalog, CultivationStage & FarmerCrop tracking
│   ├── disease_detection/   # CropDisease catalog & image scan diagnostics
│   ├── fertilizers/         # FertilizerProduct directory & NPK dosage engine
│   ├── market/              # MandiPrice listings, summaries & FarmerWatchlist
│   ├── recommendations/     # Personalized farming recommendation engine
│   ├── schemes/             # GovernmentScheme directory & eligibility evaluator
│   ├── seed_data.py         # Demo accounts and realistic agricultural seed data
│   └── test_suite.py        # End-to-end DRF APIClient test suite
├── database/
│   ├── schema_postgresql.sql
│   ├── schema_mysql.sql
│   └── seed_data.sql
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Footer, ProtectedRoute, ToastNotification
│   │   ├── context/         # AuthContext, ToastContext
│   │   ├── pages/           # All 20 feature, auth, profile & dashboard pages
│   │   └── services/        # Axios client & modular API helpers (api.js)
│   ├── index.html
│   ├── package.json
│   └── vite.config.js       # Proxies `/api` and `/media` to Django (127.0.0.1:8000)
├── .env.example
├── manage.py                # Root wrapper forwarding to backend/config/settings.py
├── package.json             # Root helper scripts
├── requirements.txt         # Pinned Python dependencies
└── README.md
```

---

## Pre-Seeded Demo Accounts

Running `python backend/seed_data.py` creates ready-to-use accounts (also available via 1-click demo buttons on `/login`):

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Farmer** | `farmer@krishivikas.org` | `Farmer@12345` | Ramesh Patel (Pune, Maharashtra — 5.0 acres, Black Cotton Soil) |
| **Officer / Admin** | `officer@krishivikas.org` | `Officer@12345` | Dr. Rajesh Sharma (Senior Agronomist & Extension Officer) |

---

## Local Setup & Installation

### 1. Prerequisites
- **Python 3.10+** (tested on Python 3.12)
- **Node.js 18+** and **npm**
- *(Optional for production DB)* PostgreSQL 15+ or MySQL 8+

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the project root and adjust values as needed:

```bash
cp .env.example .env
```

> By default, if `DATABASE_URL` is not set, Django uses local SQLite (`backend/db.sqlite3`) so the project runs immediately without extra database setup.

### 3. Backend Setup
From the project root:

```bash
# 1. Create and activate a virtual environment (recommended)
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

# 2. Install Python dependencies
pip install -r requirements.txt

# 3. Apply database migrations
python manage.py migrate

# 4. Seed realistic demo data (accounts, crops, diseases, schemes, mandi prices)
python backend/seed_data.py

# 5. Start the Django API server (http://127.0.0.1:8000)
python manage.py runserver 8000
```

### 4. Frontend Setup
Open a second terminal in the `frontend/` directory (or run from root using `--prefix frontend`):

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser. Vite proxies `/api` and `/media` requests to `http://127.0.0.1:8000`.

---

## Database Setup (PostgreSQL or MySQL)

If you want to run against **PostgreSQL** or **MySQL** instead of SQLite:

### Option A: PostgreSQL
1. Create a database and user:
   ```sql
   CREATE USER krishivikas_user WITH PASSWORD 'your_strong_password';
   CREATE DATABASE krishivikas_db OWNER krishivikas_user;
   ```
2. Set `DATABASE_URL` in your environment or `.env`:
   ```env
   DATABASE_URL=postgres://krishivikas_user:your_strong_password@localhost:5432/krishivikas_db
   ```
3. Run Django migrations and seeding (or load `database/schema_postgresql.sql` & `database/seed_data.sql`):
   ```bash
   python manage.py migrate
   python backend/seed_data.py
   ```

### Option B: MySQL
1. Install a MySQL driver (`pip install mysqlclient` or `pip install pymysql`) and create the database:
   ```sql
   CREATE DATABASE krishivikas_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'krishivikas_user'@'localhost' IDENTIFIED BY 'your_strong_password';
   GRANT ALL PRIVILEGES ON krishivikas_db.* TO 'krishivikas_user'@'localhost';
   FLUSH PRIVILEGES;
   ```
2. Set `DATABASE_URL`:
   ```env
   DATABASE_URL=mysql://krishivikas_user:your_strong_password@localhost:3306/krishivikas_db
   ```
3. Run `python manage.py migrate` and `python backend/seed_data.py` (reference DDL is also available in `database/schema_mysql.sql`).

---

## Running the Project in VS Code

1. Open the `genaiproject` folder in **VS Code** (`File -> Open Folder...`).
2. Select your Python interpreter (`Ctrl+Shift+P` -> `Python: Select Interpreter` -> choose `.venv` or system Python 3.12).
3. Open two integrated terminals (`Terminal -> New Terminal` or `Ctrl+Shift+\``):
   - **Terminal 1 (Backend)**:
     ```powershell
     python manage.py migrate
     python backend/seed_data.py
     python manage.py runserver 8000
     ```
   - **Terminal 2 (Frontend)**:
     ```powershell
     cd frontend
     npm install
     npm run dev
     ```
4. Ctrl+Click `http://localhost:5173` in Terminal 2 to open KrishiVikas in your browser.

---

## Verification & Testing

Run Django configuration checks, the automated backend API test suite, and the frontend production build:

```bash
# Backend checks and test suite
python manage.py check
python backend/test_suite.py

# Frontend production bundle check
cd frontend
npm run build
```

---

## External API & Production Notes

- **Email Delivery (Verification & Password Reset)**: Configured to use `django.core.mail.backends.console.EmailBackend` by default so verification and reset tokens appear directly in the API response / console during local evaluation. For production, configure `DJANGO_EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend` and SMTP credentials in `.env`.
- **Weather & Disease Identification**: The platform ships with built-in deterministic agro-meteorological forecast simulation and pillow-validated diagnostic pathology matching so all features work out of the box without paid third-party API keys. Live weather providers (e.g., OpenWeatherMap) or external ML inference endpoints can be plugged into `backend/advisory/` and `backend/disease_detection/` when desired.
- **Mandi Prices & Schemes**: Pre-seeded with sample Indian APMC rates and government schemes in `backend/seed_data.py`; agricultural officers can publish new Mandi prices and advisories dynamically via the Admin Dashboard (`/admin-dashboard`).

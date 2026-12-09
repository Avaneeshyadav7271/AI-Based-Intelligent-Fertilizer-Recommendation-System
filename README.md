# AgroFert AI – Intelligent Fertilizer Recommendation System

> **"Smart Fertilizer Decisions for Better Farming."**

AgroFert AI is a full-stack, enterprise-grade precision agricultural platform designed to help farmers, agronomists, and agricultural researchers optimize crop fertilization based on soil chemical parameters, crop nutrient uptake requirements, environmental climate indicators, and land acreage.

---

## 🌟 Key Features

1. **AI-Powered Fertilizer Prediction**:
   - Trained **Scikit-Learn Random Forest Classifier** (120 ensemble estimators) with **97.81% cross-validated test accuracy**.
   - Dual-engine architecture: ML Model + Validated **ICAR / FAO Agronomic Expert Engine Fallback**.
   - Input Features: Nitrogen ($N$), Phosphorus ($P$), Potassium ($K$), Soil $pH$, Soil Moisture, Soil Type, Crop Type, Temperature, Humidity, and Rainfall.

2. **Accurate Dosage & Bag Calculations**:
   - Converts nutrient deficits into commercial fertilizer quantities (Urea, DAP, MOP, 10-26-26, 28-28-0, 20-20-0, Zinc Sulphate, and Organic Vermicompost).
   - Computes required doses in kilograms and standard commercial bag units (50kg / 45kg bags) tailored to farmer's exact acreage.
   - Stage-by-stage split application schedules (Basal dressing at sowing, vegetative tillering top dressing, flowering/panicle initiation).

3. **Official PDF Prescription Reports**:
   - Download official, print-ready agronomic reports with one click via client-side PDF generation.

4. **Farmer Dashboard with Real-Time Analytics**:
   - Visual KPI summary cards: Soil Health Index (0-100), Total Recommendations, Active Crop Plots.
   - Recharts analytics: Soil nutrient status vs optimal agronomic target ranges, crop portfolio breakdown, fertilizer distribution.
   - Dynamic seasonal farming tips and weather warnings.

5. **Crop Management Portfolio**:
   - Full CRUD operations for cultivated crops with visual vegetative growth stage trackers (Germination, Vegetative, Flowering, Fruiting, Harvesting).

6. **Weather Advisory & Agro-Meteorological Safeguards**:
   - Regional climate simulation (Temperature, Humidity, Precipitation).
   - Weather-based advisories (e.g. delaying urea broadcast during high rainfall forecasts to prevent nitrate leaching).

7. **Fertilizer Knowledge Catalog**:
   - Detailed chemical encyclopedia of primary, complex, and micronutrient fertilizers with N-P-K percentages, application methods, and soil compatibility.

8. **Admin Control Panel**:
   - Platform analytics, farmer account monitoring, user status management (Active / Suspended), and live ML model telemetry.

9. **Bilingual Support**:
   - Full instant language switching between **English** and **Hindi (हिन्दी)**.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Client["Frontend (React 18 + Vite + Tailwind CSS)"]
        UI["Modern Responsive UI / Dashboard / Forms"]
        Lang["Bilingual Context (EN / HI)"]
        AuthCtx["JWT Auth Context"]
        PDF["jsPDF Report Generator"]
    end

    subgraph Backend["Backend API (Node.js + Express.js)"]
        Router["REST API Router (/api/auth, /api/crops, /api/recommendations)"]
        AuthMid["JWT & Role Middleware"]
        AgroEngine["ICAR Agronomic Calculation & Fallback Engine"]
    end

    subgraph MLService["Python ML Microservice (Flask + Scikit-Learn)"]
        App["Flask REST API (Port 5001)"]
        RF["Random Forest Classifier (97.81% Acc)"]
        Encoders["Joblib Label Encoders"]
        Eval["Model Evaluation Report JSON"]
    end

    subgraph Database["Database (MongoDB 8.0)"]
        UsersCol["Users Collection"]
        CropsCol["Crops Collection"]
        RecsCol["Recommendations Collection"]
        FertsCol["Fertilizer Database Catalog"]
    end

    UI -->|REST API Calls / Axios| Router
    Router -->|Verify Token| AuthMid
    Router -->|Inference Query| App
    App -->|Feature Processing| RF
    RF -->|Predict Class & Confidence| App
    App -->|Prediction JSON| Router
    Router -->|Calculate Dosages per Acre| AgroEngine
    Router -->|Persist Data| Database
```

---

## 📊 Machine Learning Model Evaluation Report

- **Algorithm**: Random Forest Classifier (120 Estimators, max depth 14)
- **Baseline Comparison**: Decision Tree Classifier
- **Dataset Size**: 3,200 multi-feature agricultural records across 13 crops and 7 soil types
- **Evaluation Split**: 80% Train (2,560 samples), 20% Stratified Test (640 samples)

| Metric | Score |
| :--- | :--- |
| **Test Accuracy** | **97.81%** |
| **Weighted Precision** | **97.90%** |
| **Weighted Recall** | **97.81%** |
| **Weighted F1-Score** | **97.53%** |
| **Decision Tree Accuracy** | 99.84% |

### Feature Importance Rankings
1. **Phosphorus ($P$)**: 31.12%
2. **Nitrogen ($N$)**: 29.19%
3. **Potassium ($K$)**: 25.11%
4. **Soil $pH$**: 7.84%
5. **Soil Moisture**: 1.35%
6. **Temperature**: 1.35%
7. **Humidity**: 1.33%
8. **Rainfall**: 1.29%
9. **Crop Type**: 0.71%
10. **Soil Type**: 0.70%

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router DOM v6, Axios, Recharts, Lucide React, jsPDF |
| **Backend** | Node.js, Express.js, MongoDB 8.0, Mongoose, JSON Web Tokens (JWT), bcryptjs, Morgan |
| **AI / ML** | Python 3.12, Scikit-learn, Pandas, NumPy, Joblib, Flask, Flask-CORS |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Python](https://www.python.org/) (v3.10 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (MongoDB Server 8.0 / 8.2 installed)

### 2. Launch Everything in One Click
On Windows, simply run:
```powershell
.\start-all.ps1
```
Or double-click `start-all.bat`.

### 3. Manual Step-by-Step Launch

#### A. Start MongoDB Server
```powershell
& "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath backend\data\db --port 27017
```

#### B. Start Python ML Service (Port 5001)
```powershell
cd ml-service
python app.py
```

#### C. Start Node.js Backend API (Port 5000)
```powershell
cd backend
npm install
npm run seed     # Pre-populates default admin and demo farmer
npm start
```

#### D. Start React Frontend (Port 5173)
```powershell
cd frontend
npm install
npm run dev
```

Visit **http://localhost:5173** in your web browser.

---

## 🔐 Default Demo Accounts

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Farmer** | `farmer@agrofert.ai` | `FarmerPassword@123` | Farm Dashboard, AI Prescriptions, Crop Management |
| **Admin** | `admin@agrofert.ai` | `AdminPassword@123` | Platform Analytics, User Management, Model Telemetry |

*(Quick-fill buttons are also available on the Login screen for 1-click authentication!)*

---

## 📡 REST API Documentation

### Authentication Routes (`/api/auth`)
- `POST /api/auth/register` - Create new farmer account
- `POST /api/auth/login` - Authenticate user & return JWT token
- `GET /api/auth/me` - Get logged-in user profile (Protected)
- `PUT /api/auth/profile` - Update user profile information (Protected)
- `POST /api/auth/forgot-password` - Generate password reset token
- `POST /api/auth/reset-password` - Reset password with token

### Crop Routes (`/api/crops`)
- `GET /api/crops` - List farmer's crops with search & status filters
- `GET /api/crops/:id` - Get single crop with past recommendation history
- `POST /api/crops` - Register a new crop
- `PUT /api/crops/:id` - Update crop growth stage, acreage, or notes
- `DELETE /api/crops/:id` - Remove crop record

### AI Recommendation Routes (`/api/recommendations`)
- `POST /api/recommendations/predict` - Run ML model, calculate dosages, and persist
- `GET /api/recommendations` - List recommendations with search, crop, and date filters
- `GET /api/recommendations/:id` - Get full detailed recommendation report
- `DELETE /api/recommendations/:id` - Delete recommendation report

### Dashboard & Analytics Routes
- `GET /api/dashboard/stats` - Farmer aggregated KPI metrics, averages, and Recharts data
- `GET /api/fertilizers` - Browse fertilizer database catalog

### Admin Routes (`/api/admin`) - *Admin Token Required*
- `GET /api/admin/analytics` - Platform-wide statistics, crop trends, and ML status
- `GET /api/admin/users` - Paginated user management
- `PUT /api/admin/users/:id/status` - Toggle user active/suspended status
- `GET /api/admin/recommendations` - Audit trail of all platform recommendations

---

## 📄 License
This project is open-source and developed for advancing precision agriculture and farmer livelihoods.

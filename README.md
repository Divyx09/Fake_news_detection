# Factify - Fake News Detection

Full-stack project using React (frontend), FastAPI (backend), and MongoDB.

## Stack

- Frontend: React + Vite
- Backend: FastAPI + Motor
- Database: MongoDB
- ML: scikit-learn (TF-IDF + Logistic Regression)

## Features

- Home page and protected dashboard
- Sign up, log in, forgot password, reset password
- Prediction history per user in MongoDB
- Credits deducted on each analysis
- Analytics charts with Chart.js

## 1) Start MongoDB

If Docker is installed:

```bash
docker compose up -d
```

If using local MongoDB, ensure it is running on `mongodb://localhost:27017`.

## 2) Run backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Backend health check: `http://localhost:8000/api/health`

## 3) Run frontend

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## 4) Optional: Train your own model

1. Put dataset at `backend/data/fake_news.csv`
2. CSV must contain:
   - `text`: news content
   - `label`: `0` for real, `1` for fake
3. Run:

```bash
cd backend
.venv\Scripts\activate
python train_model.py
```

Artifacts are saved to:
- `backend/app/models/fake_news_model.joblib`
- `backend/app/models/vectorizer.joblib`

If model artifacts are missing, API uses a fallback heuristic classifier.

## 5) Use a Hugging Face pre-trained model (optional)

Yes, you can use a pre-trained model from Hugging Face directly.

1. Open `backend/.env`
2. Set model details, for example:

```env
HF_MODEL_ID=hamzab/roberta-fake-news-classification
HF_TASK=text-classification
HF_FAKE_LABELS=fake,false,misleading,clickbait,label_1
```

3. Restart backend:

```bash
cd backend
.venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

Behavior priority in API:
1. Hugging Face model (if `HF_MODEL_ID` is set)
2. Local trained scikit-learn model (if artifacts exist)
3. Heuristic fallback

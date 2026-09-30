# Trajecta

**Early warning and support for university students.**

Trajecta predicts each student's risk of failing or withdrawing from a course, using their
coursework, submissions and online learning activity, and gives advisors what they need to
step in early. Grades, GPA and CGPA are projected on the Nigerian 5.0 scale.

> The app runs in **demo mode**: 30 synthetic students in week 8 of a 15-week semester, with
> every prediction made live by the model.

## How it works

| Part | What it does | How |
|---|---|---|
| **Risk prediction** | Chance a student fails or withdraws from each course, updated weekly, with plain-English reasons | XGBoost model trained on real data (OULAD), explained with SHAP values |
| **Grade projection** | Projected score, grade, GPA and CGPA, shown as a range | Transparent arithmetic from the student's own marks: current CA rate applied to the remaining CA and exam, ±10 points |
| **Alerts** | Course risk, low attendance, inactivity, low prior CGPA | Model risk levels plus simple rules (attendance < 75%, inactive ≥ 14 days, prior CGPA < 2.40) |

Risk levels: **Medium** from 33% risk (catches 80% of at-risk students), **High** from 56%
(80% of students flagged High are truly at risk).

## Features

**Students:** dashboard, per-course risk and reasons, grade projection, coursework and
activity breakdown, what-if analysis, alerts.

**Advisors:** risk overview, student list with filters, student detail, alerts to acknowledge
or resolve, notes and planned interventions (meetings, referrals).

## Model performance

Evaluated on 5,055 students the model never saw (31,404 predictions across the semester):

| Metric | XGBoost | Logistic-regression baseline |
|---|---|---|
| AUC | 0.84 | 0.82 |
| At-risk students caught (Medium or High) | 80% | 80% |
| Precision at High | 81% | 81% |
| At-risk students caught at High | 57% | 47% |

Accuracy improves through the semester: AUC is 0.72 about 5% into a course and 0.91 by about 60%.
Predicted probabilities are well calibrated. Full results are in `backend/models/metrics.json`.

## Tech stack

- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Recharts
- **Backend:** FastAPI, XGBoost, scikit-learn, pandas
- **Hosting:** Vercel (frontend) and Render (API)

## Project structure

```
trajecta/
├── backend/
│   ├── app/            FastAPI app: routers, services (predictor, projection, rules, store), demo data
│   ├── ml/             prepare_data.py, train.py: build features from OULAD and train the model
│   ├── models/         trained model (risk_model.joblib) + metrics.json
│   └── scripts/        generate_students.py: builds the 30 demo students
├── frontend/           Next.js app: landing page, demo picker, student and advisor views
└── render.yaml         Render deployment blueprint
```

## Running locally

Requirements: Python 3.13, Node.js 22.

**API**

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

**Frontend**

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000

## Retraining the model (optional)

The trained model is included. To rebuild it:

1. Download OULAD from the [UCI repository](https://archive.ics.uci.edu/dataset/349/open+university+learning+analytics+dataset)
   and unzip the CSVs into `backend/data/raw/oulad/`
2. From `backend/`: `python ml/prepare_data.py`, then `python ml/train.py`

To regenerate the demo students: `python scripts/generate_students.py`

## Deployment

1. **API on Render:** New → Blueprint → select this repo (uses `render.yaml`). Set
   `CORS_ORIGINS` to your Vercel URL.
2. **Frontend on Vercel:** import the repo with Root Directory `frontend` and set
   `NEXT_PUBLIC_API_URL` to the Render URL.

Render's free tier sleeps when idle; the first request can take up to a minute. The landing
page is pre-rendered, so it stays fast regardless.

## Limitations

- The model is trained on OULAD, a UK distance-learning university. Its patterns may not fully
  transfer to Nigerian universities; retraining on local data would be the next step.
- Attendance is not a model input (OULAD has none); it drives rule-based alerts only.
- OULAD has no prior GPA, so prior CGPA affects the CGPA projection and alerts, not the risk model.
- Grade projections assume a student keeps performing at their current CA rate.
- Demo students are synthetic; notes and alert statuses are kept in memory and reset on restart.

## Data and attribution

The risk model is trained on the [Open University Learning Analytics Dataset](https://analyse.kmi.open.ac.uk/open_dataset)
— Kuzilek, J., Hlosta, M. & Zdrahal, Z. (2017), *Scientific Data* 4, 170171 — licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

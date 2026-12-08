# AI Support Ticket Triage & Classification Systemsss

An intelligent support operations platform featuring deep learning text classification, automated priority scoring, spam defense screening, CSAT prediction, and a real-time analytics dashboard.

---

## Architecture Overview

```text
Ticket Intake Form (React)  --->  Flask REST API  --->  BiLSTM & ML Pipeline  --->  Operations Dashboard
                                                               |
                                                    +----------+----------+
                                                    |                     |
                                             Neural Models         Security Filter
                                         (Category & Priority)     (Spam Quarantine)
```

---

## Key Features

* **Multi-Class Category Classification**: Deep BiLSTM model predicting support ticket category (`Billing Inquiry`, `Cancellation Request`, `Product Inquiry`, `Refund Request`, `Technical Support`).
* **Automated Priority Assessment**: BiLSTM sequence classifier predicting ticket urgency (`high`, `medium`, `low`) with confidence scores.
* **Security & Spam Screening**: Naive Bayes + TF-IDF gatekeeper filtering phishing and malicious content into quarantine.
* **Customer Satisfaction (CSAT) Scoring**: Regression model predicting expected customer rating (1–5 stars).
* **Dedicated Ticket Form & Operations Dashboard**: Separate clean workspaces for raising tickets and monitoring live queue metrics, charts, filters, and internal notes.

---

## Tech Stack

* **Frontend**: React, Vite, Recharts, Lucide Icons
* **Backend**: Python, Flask, Flask-CORS
* **Machine Learning**: TensorFlow, Keras, Scikit-learn, Joblib

---

## Getting Started

### 1. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python app.py
```
Backend will be available on `http://localhost:8000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend will be available on `http://localhost:5173`.

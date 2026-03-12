# Instagram Cyberbullying Detection System

This project is a complete end-to-end AI system for detecting cyberbullying in Instagram comments. It includes a fine-tuned DistilBERT model, a FastAPI backend, and a React frontend.

## 1. Project Structure

```text
.
├── ml/
│   ├── balanced_dataset.csv
│   ├── requirements.txt
│   └── train.py               # Script to train DistilBERT on dataset
├── backend/
│   ├── main.py                # FastAPI entry point
│   ├── config.py              # Environment settings (Token configuration)
│   ├── instagram_api.py       # Graph API interaction
│   ├── prediction.py          # ML Inference script
│   ├── preprocessing.py       # Text cleaning utility
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/        # Login, Dashboard, PostAnalyzer
    │   ├── services/api.js    # Axios calls to backend
    │   ├── App.jsx            # Main view
    │   └── index.css          # Vanilla CSS styling
    ├── package.json
    └── ...
```

## 2. Running Instructions

### Step 1: Train the Machine Learning Model
Before running the backend, you need to train the model to generate the `models/cyberbullying_model` directory.
1. `cd ml`
2. `python -m venv venv`
3. `venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Mac/Linux)
4. `pip install -r requirements.txt`
5. `python train.py`

This will train DistilBERT on `balanced_dataset.csv` and output the artifacts into the `models/cyberbullying_model` directory.

### Step 2: Start the FastAPI Backend
1. `cd backend`
2. `python -m venv venv`
3. `venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Mac/Linux)
4. `pip install -r requirements.txt`
5. Open `config.py` and replace `your_access_token_here` with a real Instagram Graph API token. This is **REQUIRED** to fetch live comments since mock support is disabled.
6. `uvicorn main:app --reload`
*The backend will run on `http://localhost:8000`.*

### Step 3: Start the React Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`
*The frontend will start (usually on `http://localhost:5173` or `5174`). Open the provided local URL in your browser.*

## 3. Usage
- Go to the frontend URL.
- Login with any username/password.
- Paste an Instagram Post URL (e.g., `https://www.instagram.com/p/ABC123xyz/`).
- Click **Analyze**.
- The dashboard will display the Toxicity Meter, Top Offenders, and a table of abusive comments categorized by their specific label (insult, threat, abuse, religious_hate, sexual_harassment).

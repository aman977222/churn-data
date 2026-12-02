# ChurnPulse AI — Customer Churn Predictor

A static, server-free **Telecom Customer Churn Prediction** web application built with **HTML, CSS, and Vanilla JavaScript**, powered by a **Logistic Regression** model trained in Python (`scikit-learn`) and exported for instant client-side inference.

Because all model parameters (`coefficients`, `intercept`, `StandardScaler`, and `LabelEncoder` mappings) are exported into JavaScript (`frontend/js/model_data.js`), the app runs directly in the browser and is ready for one-click deployment on **GitHub Pages** without any backend server.

---

## Features

- **Pure Client-Side ML Inference**: Computes exact `LogisticRegression` probabilities and predictions directly in the browser (matching `lg_churn_model.pkl`).
- **Interactive Probability Gauge**: Animated SVG semicircular gauge showing Churn Probability (`0%–100%`), Retention Likelihood, and Risk Level (`Low`, `Moderate`, `High`).
- **Model Explainability**: Displays per-feature log-odds contributions (`coef * z_score`) so you can see which attributes pushed the prediction toward Churn or Retention.
- **Actionable Retention Recommendations**: Context-aware suggestions based on contract type, tenure, and customer profile.
- **Quick Presets & Helpers**: One-click sample profiles (`High Risk`, `Loyal`, `Sample #1`), synced tenure slider, and automatic charge estimation.
- **Dataset Benchmarks & Session History**: Contract-wise churn breakdown from `churn.csv` and an interactive prediction history table for the current session.

---

## Model & Dataset Overview

- **Algorithm**: `LogisticRegression` (`scikit-learn`)
- **Dataset**: `backend/churn.csv` (`7,043` customer records — `5,174` retained, `1,869` churned, `26.54%` baseline churn rate)
- **Train/Test Split**: 80/20 (`random_state=42`)
- **Test Set Accuracy**: `77.57%`
- **Input Features (9)**:
  1. `gender` (`Female`, `Male`)
  2. `SeniorCitizen` (`No` / `0`, `Yes` / `1`)
  3. `Partner` (`Yes`, `No`)
  4. `Dependents` (`No`, `Yes`)
  5. `tenure` (months, `>= 0`)
  6. `PhoneService` (`Yes`, `No`)
  7. `MultipleLines` (`No`, `Yes`, `No phone service`)
  8. `Contract` (`Month-to-month`, `One year`, `Two year`)
  9. `TotalCharges` (USD, `>= 0`)

---

## Project Structure

```text
├── index.html                  # Root entry point for GitHub Pages
├── README.md                   # Project documentation
├── frontend/
│   ├── index.html              # Standalone frontend entry point
│   ├── css/
│   │   └── style.css           # Responsive dark-theme dashboard styles
│   └── js/
│       ├── model_data.js       # Exported model weights, scaler, encoders & stats
│       └── app.js              # Client-side inference & interactive UI logic
└── backend/
    ├── churn.csv               # Telecom customer churn dataset
    ├── churn_data.py           # Model training script
    ├── lg_churn_model.pkl      # Trained Logistic Regression model
    ├── export_model_js.py      # Exports Python model & stats -> model_data.js
    └── churn_app.py            # Earlier Streamlit prototype
```

---

## Run Locally

No backend server is required:

1. Clone or download this repository.
2. Open `index.html` directly in any modern web browser (or via VS Code Live Server).

---

## Deploy on GitHub Pages

1. Push this repository to GitHub.
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then click **Save**.
5. GitHub Pages will publish your live site at `https://<your-username>.github.io/<repo-name>/`.

---

## Re-exporting the Model (Optional)

If you retrain `lg_churn_model.pkl` or update `churn.csv`, regenerate `frontend/js/model_data.js` by running:

```bash
python backend/export_model_js.py
```

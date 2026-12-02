// Auto-generated from backend/lg_churn_model.pkl and backend/churn.csv
// Run `python backend/export_model_js.py` to regenerate after retraining.
window.CHURN_MODEL_DATA = {
  "model_type": "LogisticRegression",
  "model_file": "lg_churn_model.pkl",
  "features": [
    "gender",
    "SeniorCitizen",
    "Partner",
    "Dependents",
    "tenure",
    "PhoneService",
    "MultipleLines",
    "Contract",
    "TotalCharges"
  ],
  "feature_labels": {
    "gender": "Gender",
    "SeniorCitizen": "Senior Citizen",
    "Partner": "Has Partner",
    "Dependents": "Has Dependents",
    "tenure": "Tenure (Months)",
    "PhoneService": "Phone Service",
    "MultipleLines": "Multiple Lines",
    "Contract": "Contract Type",
    "TotalCharges": "Total Charges ($)"
  },
  "categorical_cols": [
    "gender",
    "Partner",
    "Dependents",
    "PhoneService",
    "MultipleLines",
    "Contract"
  ],
  "encodings": {
    "gender": {
      "Female": 0,
      "Male": 1
    },
    "Partner": {
      "No": 0,
      "Yes": 1
    },
    "Dependents": {
      "No": 0,
      "Yes": 1
    },
    "PhoneService": {
      "No": 0,
      "Yes": 1
    },
    "MultipleLines": {
      "No": 0,
      "No phone service": 1,
      "Yes": 2
    },
    "Contract": {
      "Month-to-month": 0,
      "One year": 1,
      "Two year": 2
    }
  },
  "scaler_mean": [
    0.5124245651402201,
    0.16080937167199147,
    0.4845580404685836,
    0.2987220447284345,
    32.373091941782036,
    0.9020234291799787,
    0.9488817891373802,
    0.6904508342208022,
    2291.154605263158
  ],
  "scaler_scale": [
    0.49984560634367536,
    0.36735502943943854,
    0.4997614889983322,
    0.457697700149015,
    24.422371131887495,
    0.2972829668688919,
    0.948372478353407,
    0.8300944785094512,
    2260.9411301316463
  ],
  "coefficients": [
    -0.026720724709691474,
    0.1581946516736829,
    0.05189800717818839,
    -0.14191136635690074,
    -2.020561170310472,
    -0.10864878223468931,
    0.24033433979784274,
    -0.9278123876438655,
    1.4759821570674372
  ],
  "intercept": -1.7088120838160954,
  "stats": {
    "total_customers": 7043,
    "churn_count": 1869,
    "retained_count": 5174,
    "churn_rate": 26.54,
    "avg_tenure": 32.4,
    "avg_total_charges": 2283.3,
    "model_accuracy": 77.57,
    "model_file": "lg_churn_model.pkl",
    "contract_breakdown": [
      {
        "contract": "Month-to-month",
        "customers": 3875,
        "churn_rate": 42.7
      },
      {
        "contract": "One year",
        "customers": 1473,
        "churn_rate": 11.3
      },
      {
        "contract": "Two year",
        "customers": 1695,
        "churn_rate": 2.8
      }
    ]
  }
};

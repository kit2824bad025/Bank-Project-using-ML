# BankPredict AI — Term Deposit Subscription Predictor

A Flask web application for predicting whether a bank client will subscribe to a term deposit, powered by a **Random Forest Classifier** with 300 trees trained on the Bank Marketing dataset.

## Project Structure

```
bank_app/
├── app.py               # Flask backend + prediction API
├── requirements.txt     # Python dependencies
├── model/
│   └── bank_model.pkl   # Trained Random Forest model
├── templates/
│   └── index.html       # Main HTML page
└── static/
    ├── css/style.css    # Styling
    └── js/main.js       # Charts + form interactions
```

## Setup & Run

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Run the Flask app
python app.py

# 3. Open in browser
# http://localhost:5000
```

## Model Details

| Parameter         | Value              |
|-------------------|--------------------|
| Algorithm         | Random Forest      |
| n_estimators      | 300 trees          |
| max_depth         | None (unlimited)   |
| min_samples_split | 5                  |
| max_features      | sqrt(n)            |
| Criterion         | Gini impurity      |
| Task              | Binary Classification |
| Classes           | 0 = No, 1 = Yes    |

## Features Used

| Feature   | Description                     | Importance |
|-----------|---------------------------------|------------|
| duration  | Call duration (seconds)         | 41.27%     |
| month     | Month of last contact           | 12.22%     |
| age       | Client age                      | 11.32%     |
| day       | Day of month                    | 10.08%     |
| contact   | Contact communication type      | 5.99%      |
| job       | Job category                    | 4.86%      |
| housing   | Has housing loan                | 3.70%      |
| campaign  | Contacts this campaign          | 3.66%      |
| education | Education level                 | 2.87%      |
| marital   | Marital status                  | 2.34%      |
| loan      | Has personal loan               | 1.37%      |
| default   | Has credit in default           | 0.30%      |
| pdays     | Days since previous contact     | 0.00%      |
| poutcome  | Outcome of previous campaign    | 0.00%      |

## API Endpoint

`POST /predict` — accepts JSON with feature values, returns prediction + probabilities.

```json
{
  "age": 35, "job": "management", "marital": "married",
  "education": "tertiary", "default": "no", "housing": "yes",
  "loan": "no", "contact": "cellular", "day": 15,
  "month": "may", "duration": 300, "campaign": 2,
  "pdays": 999, "poutcome": "unknown"
}
```

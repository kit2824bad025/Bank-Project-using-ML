from flask import Flask, render_template, request, jsonify
import joblib
import numpy as np
import os

app = Flask(__name__)

# Load model
model_path = os.path.join(os.path.dirname(__file__), 'model', 'bank_model.pkl')
model = joblib.load(model_path)

# Feature encoding maps (matching training data)
JOB_MAP = {
    'admin': 0, 'blue-collar': 1, 'entrepreneur': 2, 'housemaid': 3,
    'management': 4, 'retired': 5, 'self-employed': 6, 'services': 7,
    'student': 8, 'technician': 9, 'unemployed': 10, 'unknown': 11
}
MARITAL_MAP = {'divorced': 0, 'married': 1, 'single': 2}
EDUCATION_MAP = {'primary': 0, 'secondary': 1, 'tertiary': 2, 'unknown': 3}
DEFAULT_MAP = {'no': 0, 'yes': 1}
HOUSING_MAP = {'no': 0, 'yes': 1}
LOAN_MAP = {'no': 0, 'yes': 1}
CONTACT_MAP = {'cellular': 0, 'telephone': 1, 'unknown': 2}
MONTH_MAP = {
    'jan': 1, 'feb': 2, 'mar': 3, 'apr': 4, 'may': 5, 'jun': 6,
    'jul': 7, 'aug': 8, 'sep': 9, 'oct': 10, 'nov': 11, 'dec': 12
}
POUTCOME_MAP = {'failure': 0, 'other': 1, 'success': 2, 'unknown': 3}

FEATURE_NAMES = ['age', 'job', 'marital', 'education', 'default', 'housing',
                 'loan', 'contact', 'day', 'month', 'duration', 'campaign',
                 'pdays', 'poutcome']

FEATURE_IMPORTANCES = {
    'duration': 41.27,
    'month': 12.22,
    'age': 11.32,
    'day': 10.08,
    'contact': 5.99,
    'job': 4.86,
    'housing': 3.70,
    'campaign': 3.66,
    'education': 2.87,
    'marital': 2.34,
    'loan': 1.37,
    'default': 0.30,
    'pdays': 0.00,
    'poutcome': 0.00
}

MODEL_INFO = {
    'algorithm': 'Random Forest Classifier',
    'n_estimators': 300,
    'max_depth': 'None (unlimited)',
    'min_samples_split': 5,
    'max_features': 'sqrt',
    'criterion': 'gini',
    'n_features': 14,
    'classes': ['No Subscription (0)', 'Subscribed (1)'],
    'task': 'Binary Classification',
    'dataset': 'Bank Marketing Dataset'
}


@app.route('/')
def index():
    return render_template('index.html', model_info=MODEL_INFO, feature_importances=FEATURE_IMPORTANCES)


@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json

        age = int(data['age'])
        job = JOB_MAP.get(data['job'], 11)
        marital = MARITAL_MAP.get(data['marital'], 1)
        education = EDUCATION_MAP.get(data['education'], 3)
        default = DEFAULT_MAP.get(data['default'], 0)
        housing = HOUSING_MAP.get(data['housing'], 0)
        loan = LOAN_MAP.get(data['loan'], 0)
        contact = CONTACT_MAP.get(data['contact'], 2)
        day = int(data['day'])
        month = MONTH_MAP.get(data['month'], 5)
        duration = int(data['duration'])
        campaign = int(data['campaign'])
        pdays = int(data.get('pdays', 999))
        poutcome = POUTCOME_MAP.get(data.get('poutcome', 'unknown'), 3)

        features = np.array([[age, job, marital, education, default, housing,
                               loan, contact, day, month, duration, campaign,
                               pdays, poutcome]])

        prediction = model.predict(features)[0]
        proba = model.predict_proba(features)[0]
        confidence = float(max(proba)) * 100

        return jsonify({
            'success': True,
            'prediction': int(prediction),
            'label': 'Will Subscribe' if prediction == 1 else 'Will Not Subscribe',
            'confidence': round(confidence, 2),
            'prob_yes': round(float(proba[1]) * 100, 2),
            'prob_no': round(float(proba[0]) * 100, 2)
        })

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400


@app.route('/model-info')
def model_info():
    return jsonify({'model': MODEL_INFO, 'feature_importances': FEATURE_IMPORTANCES})


if __name__ == '__main__':
    app.run(debug=True, port=5000)

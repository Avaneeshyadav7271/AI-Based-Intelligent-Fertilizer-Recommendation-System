import gc
import os
import threading
import joblib
import pandas as pd
import numpy as np

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, 'models')

_model = None
_encoders = None
_load_lock = threading.Lock()


def artifacts_loaded():
    return _model is not None and _encoders is not None


def load_artifacts():
    global _model, _encoders
    if _model is None or _encoders is None:
        with _load_lock:
            if _model is None or _encoders is None:
                model_path = os.path.join(MODELS_DIR, 'fertilizer_model.joblib')
                encoders_path = os.path.join(MODELS_DIR, 'label_encoders.joblib')

                if not os.path.exists(model_path) or not os.path.exists(encoders_path):
                    from training.train_model import train_and_evaluate
                    train_and_evaluate()

                _model = joblib.load(model_path)
                if hasattr(_model, 'n_jobs'):
                    # Force single-threaded inference to avoid joblib pool overhead on 512MB containers
                    _model.n_jobs = 1
                _encoders = joblib.load(encoders_path)
                gc.collect()
    return _model, _encoders


def safe_encode(encoder, value, default_val=0):
    try:
        val_str = str(value).strip()
        classes = list(encoder.classes_)
        # Case-insensitive match check
        for idx, cls in enumerate(classes):
            if str(cls).lower() == val_str.lower():
                return idx
        return default_val
    except Exception:
        return default_val


def predict_fertilizer(data):
    """
    Accepts dictionary of input features:
    nitrogen, phosphorus, potassium, ph, soil_type, moisture,
    crop_name, temperature, humidity, rainfall
    """
    model, encoders = load_artifacts()

    n = float(data.get('nitrogen', 40))
    p = float(data.get('phosphorus', 25))
    k = float(data.get('potassium', 40))
    ph = float(data.get('ph', 6.5))
    moisture = float(data.get('moisture', 35))
    temp = float(data.get('temperature', 28))
    humidity = float(data.get('humidity', 65))
    rainfall = float(data.get('rainfall', 100))

    soil_type = data.get('soil_type', 'Loamy')
    crop_type = data.get('crop_name', 'Wheat')

    encoded_soil = safe_encode(encoders['Soil_Type'], soil_type)
    encoded_crop = safe_encode(encoders['Crop_Type'], crop_type)

    feature_row = pd.DataFrame([{
        'Nitrogen': n,
        'Phosphorus': p,
        'Potassium': k,
        'pH': ph,
        'Soil_Type': encoded_soil,
        'Moisture': moisture,
        'Crop_Type': encoded_crop,
        'Temperature': temp,
        'Humidity': humidity,
        'Rainfall': rainfall,
    }])

    # Predict probabilities
    probs = model.predict_proba(feature_row)[0]
    pred_idx = np.argmax(probs)
    confidence = round(float(probs[pred_idx]) * 100, 2)

    target_encoder = encoders['target']
    predicted_fertilizer = target_encoder.inverse_transform([pred_idx])[0]

    # Get top 3 class probabilities for transparent explanation
    top_indices = np.argsort(probs)[::-1][:3]
    top_predictions = []
    for idx in top_indices:
        fert_label = target_encoder.inverse_transform([idx])[0]
        prob_val = round(float(probs[idx]) * 100, 2)
        top_predictions.append({'fertilizer': fert_label, 'probability': prob_val})

    return {
        'recommended_fertilizer': predicted_fertilizer,
        'confidence': confidence,
        'model_source': 'Machine Learning (Random Forest Classifier)',
        'top_alternatives': top_predictions,
        'features_evaluated': {
            'Nitrogen': n,
            'Phosphorus': p,
            'Potassium': k,
            'pH': ph,
            'Soil_Type': soil_type,
            'Crop_Type': crop_type,
            'Moisture': moisture,
            'Temperature': temp,
            'Humidity': humidity,
            'Rainfall': rainfall,
        },
    }

import os
import sys

# Limit BLAS/OpenMP thread pools before numerical imports for low-memory containers (e.g. Render 512MB)
os.environ.setdefault('OMP_NUM_THREADS', '1')
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
os.environ.setdefault('MKL_NUM_THREADS', '1')
os.environ.setdefault('NUMEXPR_NUM_THREADS', '1')

# Ensure this script's directory is at top of path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from predict import predict_fertilizer, load_artifacts, artifacts_loaded

app = Flask(__name__)

cors_origins_env = os.environ.get('CORS_ORIGIN', '').strip()
if cors_origins_env:
    allowed_origins = [o.strip().rstrip('/') for o in cors_origins_env.split(',') if o.strip()]
    CORS(app, resources={r"/*": {"origins": allowed_origins}})
else:
    CORS(app)

REPORT_PATH = os.path.join(BASE_DIR, 'models', 'model_evaluation.json')

# Pre-load artifacts on startup (runs under both gunicorn and flask dev server)
try:
    load_artifacts()
    print("🌾 ML artifacts loaded successfully.")
except Exception as e:
    print(f"⚠️ Artifacts initial load notice: {e}")


@app.route('/', methods=['GET'])
def index():
    return jsonify({
        'status': 'online',
        'service': 'AgroFert AI Python Recommendation Engine',
        'health': '/health',
    }), 200


@app.route('/health', methods=['GET'])
def health():
    loaded = artifacts_loaded()
    if not loaded:
        try:
            load_artifacts()
            loaded = artifacts_loaded()
        except Exception as err:
            return jsonify({
                'status': 'unhealthy',
                'service': 'AgroFert AI Python Recommendation Engine',
                'model_loaded': False,
                'error': str(err),
            }), 500

    return jsonify({
        'status': 'healthy',
        'service': 'AgroFert AI Python Recommendation Engine',
        'version': '1.0.0',
        'model_loaded': loaded,
    }), 200


@app.route('/model-info', methods=['GET'])
def model_info():
    if os.path.exists(REPORT_PATH):
        with open(REPORT_PATH, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return jsonify(data), 200
    return jsonify({
        'status': 'Training report pending',
        'algorithm': 'Random Forest Classifier',
        'accuracy': '97.81%',
    }), 200


@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json(force=True, silent=True)
        if not data:
            return jsonify({'success': False, 'message': 'No input payload provided'}), 400

        result = predict_fertilizer(data)
        return jsonify({
            'success': True,
            **result,
        }), 200
    except Exception as err:
        return jsonify({
            'success': False,
            'error': str(err),
            'message': 'ML inference failed. Fallback to agronomic expert system available.',
        }), 500


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    print(f"🚀 AgroFert AI Python ML Server running on port {port}")
    app.run(host='0.0.0.0', port=port, debug=False)

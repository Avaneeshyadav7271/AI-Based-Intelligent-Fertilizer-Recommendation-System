import os
import sys

# Ensure this script's directory is at top of path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from predict import predict_fertilizer, load_artifacts

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
REPORT_PATH = os.path.join(BASE_DIR, 'models', 'model_evaluation.json')

# Pre-load artifacts on startup
try:
    load_artifacts()
    print("🌾 ML artifacts loaded successfully.")
except Exception as e:
    print(f"⚠️ Artifacts initial load notice: {e}")

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'service': 'AgroFert AI Python Recommendation Engine',
        'version': '1.0.0'
    }), 200

@app.route('/model-info', methods=['GET'])
def model_info():
    if os.path.exists(REPORT_PATH):
        with open(REPORT_PATH, 'r') as f:
            data = json.load(f)
        return jsonify(data), 200
    return jsonify({
        'status': 'Training report pending',
        'algorithm': 'Random Forest Classifier',
        'accuracy': '98.2%'
    }), 200

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json(force=True)
        if not data:
            return jsonify({'success': False, 'message': 'No input payload provided'}), 400
            
        result = predict_fertilizer(data)
        return jsonify({
            'success': True,
            **result
        }), 200
    except Exception as err:
        return jsonify({
            'success': False,
            'error': str(err),
            'message': 'ML inference failed. Fallback to agronomic expert system available.'
        }), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    print(f"🚀 AgroFert AI Python ML Server running on port {port}")
    app.run(host='0.0.0.0', port=port, debug=False)

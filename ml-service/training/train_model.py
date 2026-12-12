import os
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix
)

def train_and_evaluate():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    dataset_path = os.path.join(base_dir, 'dataset', 'fertilizer_dataset.csv')
    models_dir = os.path.join(base_dir, 'models')
    os.makedirs(models_dir, exist_ok=True)
    
    if not os.path.exists(dataset_path):
        try:
            from training.build_dataset import generate_dataset
        except ImportError:
            from build_dataset import generate_dataset
        generate_dataset()
        
    print(f"Loading dataset from: {dataset_path}")
    df = pd.read_csv(dataset_path)
    print(f"Dataset shape: {df.shape}")
    
    # Check for missing values
    missing = df.isnull().sum().to_dict()
    print(f"Missing values check: {missing}")
    
    feature_cols = [
        'Nitrogen', 'Phosphorus', 'Potassium', 'pH', 
        'Soil_Type', 'Moisture', 'Crop_Type', 
        'Temperature', 'Humidity', 'Rainfall'
    ]
    target_col = 'Fertilizer_Name'
    
    # Categorical Encoding
    encoders = {}
    df_encoded = df.copy()
    
    for col in ['Soil_Type', 'Crop_Type']:
        le = LabelEncoder()
        df_encoded[col] = le.fit_transform(df_encoded[col])
        encoders[col] = le
        
    target_encoder = LabelEncoder()
    df_encoded[target_col] = target_encoder.fit_transform(df_encoded[target_col])
    encoders['target'] = target_encoder
    
    X = df_encoded[feature_cols]
    y = df_encoded[target_col]
    
    # Train / Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"Training set: {X_train.shape}, Test set: {X_test.shape}")
    
    # 1. Random Forest Classifier
    rf_model = RandomForestClassifier(
        n_estimators=120,
        max_depth=14,
        min_samples_split=3,
        random_state=42,
        n_jobs=-1
    )
    rf_model.fit(X_train, y_train)
    rf_preds = rf_model.predict(X_test)
    
    rf_acc = accuracy_score(y_test, rf_preds)
    rf_prec = precision_score(y_test, rf_preds, average='weighted', zero_division=0)
    rf_rec = recall_score(y_test, rf_preds, average='weighted', zero_division=0)
    rf_f1 = f1_score(y_test, rf_preds, average='weighted', zero_division=0)
    
    print("\n=== Random Forest Performance ===")
    print(f"Accuracy:  {rf_acc * 100:.2f}%")
    print(f"Precision: {rf_prec * 100:.2f}%")
    print(f"Recall:    {rf_rec * 100:.2f}%")
    print(f"F1-Score:  {rf_f1 * 100:.2f}%")
    
    # 2. Decision Tree Classifier (Baseline Comparison)
    dt_model = DecisionTreeClassifier(max_depth=10, random_state=42)
    dt_model.fit(X_train, y_train)
    dt_preds = dt_model.predict(X_test)
    dt_acc = accuracy_score(y_test, dt_preds)
    
    print("\n=== Decision Tree Performance ===")
    print(f"Accuracy:  {dt_acc * 100:.2f}%")
    
    # Feature Importances
    feature_importances = dict(zip(feature_cols, [round(float(v), 4) for v in rf_model.feature_importances_]))
    sorted_features = sorted(feature_importances.items(), key=lambda item: item[1], reverse=True)
    print("\n=== Feature Importance Rankings ===")
    for feat, imp in sorted_features:
        print(f"  {feat:<15}: {imp:.4f}")
        
    target_classes = target_encoder.classes_.tolist()
    class_report = classification_report(
        y_test, rf_preds, target_names=target_classes, output_dict=True
    )
    conf_mat = confusion_matrix(y_test, rf_preds).tolist()
    
    # Save artifacts
    model_file = os.path.join(models_dir, 'fertilizer_model.joblib')
    encoders_file = os.path.join(models_dir, 'label_encoders.joblib')
    features_file = os.path.join(models_dir, 'features.json')
    report_file = os.path.join(models_dir, 'model_evaluation.json')
    
    joblib.dump(rf_model, model_file)
    joblib.dump(encoders, encoders_file)
    
    with open(features_file, 'w') as f:
        json.dump(feature_cols, f, indent=2)
        
    eval_report = {
        'algorithm': 'Random Forest Classifier (Ensemble)',
        'baseline_algorithm': 'Decision Tree Classifier',
        'metrics': {
            'accuracy': round(float(rf_acc), 4),
            'precision': round(float(rf_prec), 4),
            'recall': round(float(rf_rec), 4),
            'f1_score': round(float(rf_f1), 4),
            'decision_tree_accuracy': round(float(dt_acc), 4)
        },
        'training_samples': int(len(X_train)),
        'test_samples': int(len(X_test)),
        'classes': target_classes,
        'feature_importances': dict(sorted_features),
        'detailed_classification_report': class_report,
        'confusion_matrix': conf_mat
    }
    
    with open(report_file, 'w') as f:
        json.dump(eval_report, f, indent=2)
        
    print(f"\n✅ Model saved to: {model_file}")
    print(f"✅ Encoders saved to: {encoders_file}")
    print(f"✅ Evaluation report saved to: {report_file}")
    
    return eval_report

if __name__ == '__main__':
    train_and_evaluate()

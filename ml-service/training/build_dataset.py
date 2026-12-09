import os
import numpy as np
import pandas as pd

np.random.seed(42)

CROPS = [
    'Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane', 
    'Pulses', 'Barley', 'Soybean', 'Tomato', 'Potato', 
    'Groundnut', 'Mustard', 'Millets'
]

SOIL_TYPES = ['Clayey', 'Sandy', 'Loamy', 'Black', 'Red', 'Alluvial', 'Laterite']

# Agronomic optimal targets per crop (N, P, K in kg/ha, pH range, moisture %)
CROP_PROFILES = {
    'Rice': {'n_opt': 110, 'p_opt': 50, 'k_opt': 50, 'ph_range': (5.5, 7.5), 'moisture_range': (45, 80), 'temp_range': (22, 36), 'humidity': (60, 95), 'rainfall': (120, 280)},
    'Wheat': {'n_opt': 120, 'p_opt': 60, 'k_opt': 40, 'ph_range': (6.0, 7.5), 'moisture_range': (30, 60), 'temp_range': (15, 28), 'humidity': (40, 70), 'rainfall': (40, 100)},
    'Maize': {'n_opt': 130, 'p_opt': 60, 'k_opt': 50, 'ph_range': (5.8, 7.5), 'moisture_range': (35, 65), 'temp_range': (20, 32), 'humidity': (50, 80), 'rainfall': (60, 150)},
    'Cotton': {'n_opt': 110, 'p_opt': 50, 'k_opt': 50, 'ph_range': (6.0, 8.0), 'moisture_range': (30, 55), 'temp_range': (24, 38), 'humidity': (40, 75), 'rainfall': (50, 120)},
    'Sugarcane': {'n_opt': 260, 'p_opt': 110, 'k_opt': 130, 'ph_range': (6.0, 8.0), 'moisture_range': (45, 75), 'temp_range': (25, 38), 'humidity': (60, 85), 'rainfall': (100, 220)},
    'Pulses': {'n_opt': 25, 'p_opt': 50, 'k_opt': 25, 'ph_range': (6.0, 7.5), 'moisture_range': (25, 50), 'temp_range': (18, 30), 'humidity': (35, 65), 'rainfall': (40, 90)},
    'Barley': {'n_opt': 90, 'p_opt': 40, 'k_opt': 30, 'ph_range': (6.0, 7.5), 'moisture_range': (25, 50), 'temp_range': (12, 25), 'humidity': (35, 65), 'rainfall': (35, 80)},
    'Soybean': {'n_opt': 35, 'p_opt': 65, 'k_opt': 40, 'ph_range': (6.0, 7.0), 'moisture_range': (35, 60), 'temp_range': (20, 32), 'humidity': (50, 75), 'rainfall': (70, 140)},
    'Tomato': {'n_opt': 130, 'p_opt': 70, 'k_opt': 80, 'ph_range': (6.0, 7.0), 'moisture_range': (40, 65), 'temp_range': (18, 30), 'humidity': (50, 80), 'rainfall': (50, 110)},
    'Potato': {'n_opt': 160, 'p_opt': 100, 'k_opt': 110, 'ph_range': (5.2, 6.8), 'moisture_range': (40, 70), 'temp_range': (15, 24), 'humidity': (60, 85), 'rainfall': (60, 120)},
    'Groundnut': {'n_opt': 25, 'p_opt': 45, 'k_opt': 40, 'ph_range': (6.0, 7.2), 'moisture_range': (30, 55), 'temp_range': (22, 34), 'humidity': (45, 75), 'rainfall': (50, 110)},
    'Mustard': {'n_opt': 90, 'p_opt': 40, 'k_opt': 40, 'ph_range': (6.0, 7.5), 'moisture_range': (25, 50), 'temp_range': (12, 26), 'humidity': (40, 70), 'rainfall': (30, 75)},
    'Millets': {'n_opt': 60, 'p_opt': 30, 'k_opt': 30, 'ph_range': (5.5, 7.5), 'moisture_range': (20, 45), 'temp_range': (24, 38), 'humidity': (30, 60), 'rainfall': (30, 70)},
}

def determine_fertilizer(n, p, k, ph, crop):
    # Agronomic rule mapping based on nutrient ratio and deficits
    n_gap = max(0, 50 - n)
    p_gap = max(0, 30 - p)
    k_gap = max(0, 45 - k)
    
    if ph < 5.4:
        return 'Organic Manure'
    
    # Severe Phosphorus deficit
    if p_gap > 18 and n_gap < 15 and k_gap < 15:
        return 'DAP'
    
    # Severe Potassium deficit
    if k_gap > 22 and n_gap < 20 and p_gap < 15:
        return 'MOP'
    
    # Severe Nitrogen deficit
    if n_gap > 20 and p_gap < 15 and k_gap < 15:
        return 'Urea'
    
    # High P and K deficit simultaneously
    if p_gap > 12 and k_gap > 15:
        return '10-26-26'
    
    # High N and P deficit
    if n_gap > 15 and p_gap > 15 and k_gap < 15:
        return '28-28-0'
    
    # Moderate balanced deficiency with high P demand
    if p_gap > 10 and n_gap > 10:
        return '20-20-0'
    
    if p_gap > 15:
        return '14-35-14'
        
    if n_gap > 15:
        return 'Urea'
        
    if k_gap > 15:
        return 'MOP'
        
    return 'Organic Manure'

def generate_dataset(num_samples=3200):
    records = []
    
    for _ in range(num_samples):
        crop = np.random.choice(CROPS)
        soil = np.random.choice(SOIL_TYPES)
        profile = CROP_PROFILES[crop]
        
        # Simulate realistic soil nutrient test variations (N: 10-140, P: 5-120, K: 10-180)
        n = int(np.clip(np.random.normal(loc=42, scale=22), 10, 120))
        p = int(np.clip(np.random.normal(loc=26, scale=18), 5, 95))
        k = int(np.clip(np.random.normal(loc=38, scale=24), 8, 140))
        
        ph = round(float(np.clip(np.random.normal(loc=6.5, scale=0.7), 4.5, 8.8)), 2)
        moisture = round(float(np.clip(np.random.normal(loc=np.mean(profile['moisture_range']), scale=10), 15, 85)), 1)
        temp = round(float(np.clip(np.random.normal(loc=np.mean(profile['temp_range']), scale=5), 12, 42)), 1)
        humidity = round(float(np.clip(np.random.normal(loc=np.mean(profile['humidity']), scale=12), 25, 95)), 1)
        rainfall = round(float(np.clip(np.random.normal(loc=np.mean(profile['rainfall']), scale=35), 20, 320)), 1)
        
        fertilizer = determine_fertilizer(n, p, k, ph, crop)
        
        records.append({
            'Nitrogen': n,
            'Phosphorus': p,
            'Potassium': k,
            'pH': ph,
            'Soil_Type': soil,
            'Moisture': moisture,
            'Crop_Type': crop,
            'Temperature': temp,
            'Humidity': humidity,
            'Rainfall': rainfall,
            'Fertilizer_Name': fertilizer
        })
        
    df = pd.DataFrame(records)
    
    out_dir = os.path.join(os.path.dirname(__file__), '..', 'dataset')
    os.makedirs(out_dir, exist_ok=True)
    out_file = os.path.join(out_dir, 'fertilizer_dataset.csv')
    df.to_csv(out_file, index=False)
    print(f"Dataset successfully created at {out_file} with {len(df)} records.")
    print("Fertilizer class distribution:")
    print(df['Fertilizer_Name'].value_counts())
    return out_file

if __name__ == '__main__':
    generate_dataset()

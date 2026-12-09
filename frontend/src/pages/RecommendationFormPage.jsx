import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { recommendationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { useLanguage } from '../context/LanguageContext';

const SOIL_TYPES = ['Clayey', 'Sandy', 'Loamy', 'Black', 'Red', 'Alluvial', 'Laterite'];
const CROPS = [
  'Rice',
  'Wheat',
  'Maize',
  'Cotton',
  'Sugarcane',
  'Pulses',
  'Barley',
  'Soybean',
  'Tomato',
  'Potato',
  'Groundnut',
  'Mustard',
  'Millets',
];
const GROWTH_STAGES = ['Germination', 'Vegetative', 'Flowering', 'Fruiting', 'Harvesting'];
const IRRIGATION_TYPES = ['Drip', 'Sprinkler', 'Flood', 'Rainfed'];

const PRESETS = [
  {
    label: 'Paddy / Rice (Punjab)',
    cropName: 'Rice',
    variety: 'Basmati 1121',
    soilType: 'Alluvial',
    nitrogen: 28,
    phosphorus: 14,
    potassium: 36,
    ph: 7.2,
    moisture: 65,
    growthStage: 'Vegetative',
    previousCrop: 'Wheat',
    state: 'Punjab',
    district: 'Ludhiana',
    temperature: 30,
    humidity: 78,
    rainfall: 160,
    landArea: 3,
    areaUnit: 'acres',
    irrigationType: 'Flood',
  },
  {
    label: 'Wheat (Uttar Pradesh)',
    cropName: 'Wheat',
    variety: 'HD-2967',
    soilType: 'Loamy',
    nitrogen: 35,
    phosphorus: 12,
    potassium: 38,
    ph: 6.8,
    moisture: 45,
    growthStage: 'Germination',
    previousCrop: 'Rice',
    state: 'Uttar Pradesh',
    district: 'Varanasi',
    temperature: 20,
    humidity: 55,
    rainfall: 40,
    landArea: 2.5,
    areaUnit: 'acres',
    irrigationType: 'Sprinkler',
  },
  {
    label: 'Cotton (Gujarat)',
    cropName: 'Cotton',
    variety: 'Bt Cotton',
    soilType: 'Black',
    nitrogen: 24,
    phosphorus: 16,
    potassium: 22,
    ph: 7.8,
    moisture: 38,
    growthStage: 'Flowering',
    previousCrop: 'Groundnut',
    state: 'Gujarat',
    district: 'Rajkot',
    temperature: 34,
    humidity: 60,
    rainfall: 80,
    landArea: 5,
    areaUnit: 'acres',
    irrigationType: 'Drip',
  },
];

export default function RecommendationFormPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nitrogen: 32,
    phosphorus: 16,
    potassium: 35,
    ph: 6.8,
    soilType: 'Loamy',
    moisture: 42,
    cropName: 'Wheat',
    variety: '',
    growthStage: 'Vegetative',
    previousCrop: 'Fallow',
    state: user?.state || 'Punjab',
    district: user?.district || 'Ludhiana',
    temperature: 28,
    humidity: 62,
    rainfall: 90,
    landArea: user?.landArea || 2.5,
    areaUnit: user?.areaUnit || 'acres',
    irrigationType: 'Drip',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const applyPreset = (preset) => {
    setFormData((prev) => ({
      ...prev,
      ...preset,
    }));
    showNotification(`Loaded preset data for ${preset.label}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await recommendationAPI.predict(formData);
      if (res.data && res.data.success) {
        showNotification('Recommendation generated successfully.');
        navigate(`/recommendations/${res.data.data._id}`);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Calculation failed. Please verify your input values.'
      );
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Title & Preset Bar */}
      <div className="bg-white border border-[#E0E0E0] p-4 rounded">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#222222]">Fertilizer Recommendation Form</h2>
            <p className="text-xs text-[#666666]">
              Enter soil test results and crop details to compute recommended fertilizer doses.
            </p>
          </div>
          {/* Quick presets */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-[#666666] font-medium mr-1">Load Preset:</span>
            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => applyPreset(p)}
                className="px-2.5 py-1 text-xs border border-[#E0E0E0] rounded hover:bg-[#F5F6F4] text-[#222222]"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-[#FDEDED] border border-[#F5C2C2] text-[#D64545] text-xs rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* SECTION 1: Soil Test Data */}
        <div className="bg-white border border-[#E0E0E0] p-4 sm:p-5 rounded">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#2E6B45] pb-2 border-b border-[#E0E0E0] mb-4">
            1. Soil Test Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#222222] mb-1">
                Nitrogen (N) <span className="text-xs font-normal text-[#666666]">(kg/ha)</span> *
              </label>
              <input
                type="number"
                step="1"
                min="0"
                max="250"
                required
                name="nitrogen"
                value={formData.nitrogen}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs"
              />
              <span className="text-[11px] text-[#666666]">Standard range: 20 - 80</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#222222] mb-1">
                Phosphorus (P) <span className="text-xs font-normal text-[#666666]">(kg/ha)</span> *
              </label>
              <input
                type="number"
                step="1"
                min="0"
                max="200"
                required
                name="phosphorus"
                value={formData.phosphorus}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs"
              />
              <span className="text-[11px] text-[#666666]">Standard range: 10 - 50</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#222222] mb-1">
                Potassium (K) <span className="text-xs font-normal text-[#666666]">(kg/ha)</span> *
              </label>
              <input
                type="number"
                step="1"
                min="0"
                max="300"
                required
                name="potassium"
                value={formData.potassium}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs"
              />
              <span className="text-[11px] text-[#666666]">Standard range: 25 - 90</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#222222] mb-1">
                Soil pH *
              </label>
              <input
                type="number"
                step="0.1"
                min="3.5"
                max="10.0"
                required
                name="ph"
                value={formData.ph}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs"
              />
              <span className="text-[11px] text-[#666666]">Optimal neutral range: 6.0 - 7.5</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#222222] mb-1">
                Soil Type *
              </label>
              <select
                name="soilType"
                value={formData.soilType}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs"
              >
                {SOIL_TYPES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#222222] mb-1">
                Soil Moisture <span className="text-xs font-normal text-[#666666]">(%)</span>
              </label>
              <input
                type="number"
                step="1"
                min="5"
                max="95"
                name="moisture"
                value={formData.moisture}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs"
              />
              <span className="text-[11px] text-[#666666]">Moisture level estimate</span>
            </div>
          </div>
        </div>

        {/* SECTION 2: Crop Information */}
        <div className="bg-white border border-[#E0E0E0] p-4 sm:p-5 rounded">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#2E6B45] pb-2 border-b border-[#E0E0E0] mb-4">
            2. Crop Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#222222] mb-1">
                Crop Name *
              </label>
              <select
                name="cropName"
                value={formData.cropName}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs"
              >
                {CROPS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#222222] mb-1">
                Crop Variety <span className="text-xs font-normal text-[#666666]">(optional)</span>
              </label>
              <input
                type="text"
                name="variety"
                value={formData.variety}
                onChange={handleChange}
                placeholder="e.g. Basmati, PBW 550"
                className="w-full px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#222222] mb-1">
                Growth Stage *
              </label>
              <select
                name="growthStage"
                value={formData.growthStage}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs"
              >
                {GROWTH_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#222222] mb-1">
                Previous Crop <span className="text-xs font-normal text-[#666666]">(optional)</span>
              </label>
              <input
                type="text"
                name="previousCrop"
                value={formData.previousCrop}
                onChange={handleChange}
                placeholder="e.g. Fallow, Mustard"
                className="w-full px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3 & 4: Field & Environmental Data */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Field Details */}
          <div className="bg-white border border-[#E0E0E0] p-4 sm:p-5 rounded">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2E6B45] pb-2 border-b border-[#E0E0E0] mb-4">
              3. Field Dimensions & Irrigation
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#222222] mb-1">
                    Land Area *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    name="landArea"
                    value={formData.landArea}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#222222] mb-1">
                    Unit
                  </label>
                  <select
                    name="areaUnit"
                    value={formData.areaUnit}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs"
                  >
                    <option value="acres">Acres</option>
                    <option value="hectares">Hectares</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#222222] mb-1">
                  Irrigation Method
                </label>
                <select
                  name="irrigationType"
                  value={formData.irrigationType}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs"
                >
                  {IRRIGATION_TYPES.map((it) => (
                    <option key={it} value={it}>
                      {it}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Climate & Location */}
          <div className="bg-white border border-[#E0E0E0] p-4 sm:p-5 rounded">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2E6B45] pb-2 border-b border-[#E0E0E0] mb-4">
              4. Location & Climate Factors
            </h3>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#222222] mb-1">State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#222222] mb-1">District</label>
                  <input
                    type="text"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#222222] mb-1">Temp (°C)</label>
                  <input
                    type="number"
                    step="0.5"
                    name="temperature"
                    value={formData.temperature}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#222222] mb-1">Humidity (%)</label>
                  <input
                    type="number"
                    step="1"
                    name="humidity"
                    value={formData.humidity}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#222222] mb-1">Rain (mm)</label>
                  <input
                    type="number"
                    step="1"
                    name="rainfall"
                    value={formData.rainfall}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Submit Footer */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-semibold transition-colors disabled:opacity-50"
          >
            {loading ? 'Processing Agronomic Model...' : 'Calculate Fertilizer Requirements'}
          </button>
        </div>
      </form>
    </div>
  );
}

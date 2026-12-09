const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    crop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      default: null,
    },
    soilData: {
      nitrogen: { type: Number, required: true },
      phosphorus: { type: Number, required: true },
      potassium: { type: Number, required: true },
      ph: { type: Number, required: true },
      soilType: { type: String, required: true },
      moisture: { type: Number, default: 35 },
    },
    cropData: {
      cropName: { type: String, required: true },
      variety: { type: String, default: '' },
      growthStage: { type: String, required: true },
      previousCrop: { type: String, default: '' },
      landArea: { type: Number, required: true },
      areaUnit: { type: String, default: 'acres' },
      irrigationType: { type: String, default: 'Drip' },
    },
    envData: {
      state: { type: String, default: 'National' },
      district: { type: String, default: 'Regional' },
      temperature: { type: Number, required: true },
      humidity: { type: Number, required: true },
      rainfall: { type: Number, required: true },
    },
    prediction: {
      primaryFertilizer: { type: String, required: true },
      fertilizerCategory: { type: String, default: 'NPK Compound' },
      confidence: { type: Number, default: 94.5 },
      modelSource: {
        type: String,
        default: 'Machine Learning (Random Forest Classifier)',
      },
      soilAnalysis: {
        nitrogenStatus: { type: String, default: 'Optimal' },
        phosphorusStatus: { type: String, default: 'Optimal' },
        potassiumStatus: { type: String, default: 'Optimal' },
        phStatus: { type: String, default: 'Neutral' },
        suitabilitySummary: { type: String, default: '' },
      },
      deficiencyAnalysis: {
        deficientNutrients: { type: [String], default: [] },
        excessiveNutrients: { type: [String], default: [] },
        cropImpactExplanation: { type: String, default: '' },
      },
      fertilizerPrescription: [
        {
          fertilizerName: String,
          category: String,
          quantityKg: Number,
          bagsRecommended: String,
          applicationMethod: String,
          applicationTiming: String,
          estimatedCostINR: Number,
          reason: String,
        },
      ],
      applicationSchedule: [
        {
          stage: String,
          timing: String,
          fertilizer: String,
          quantityKg: Number,
          instruction: String,
        },
      ],
      precautions: { type: [String], default: [] },
      irrigationAdvice: { type: String, default: '' },
      weatherAlert: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Recommendation', recommendationSchema);

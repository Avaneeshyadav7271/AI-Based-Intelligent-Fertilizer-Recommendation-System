const mongoose = require('mongoose');

const fertilizerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Nitrogenous',
        'Phosphatic',
        'Potassic',
        'Complex/NPK',
        'Micronutrient',
        'Organic Bio-fertilizer',
      ],
    },
    npkRatio: {
      type: String,
      default: '0:0:0',
    },
    nitrogenPercent: {
      type: Number,
      default: 0,
    },
    phosphorusPercent: {
      type: Number,
      default: 0,
    },
    potassiumPercent: {
      type: Number,
      default: 0,
    },
    secondaryNutrients: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      required: true,
    },
    soilTypesSuitable: {
      type: [String],
      default: ['All Soil Types'],
    },
    suitableCrops: {
      type: [String],
      default: ['All Major Crops'],
    },
    applicationMethod: {
      type: String,
      default: 'Broadcasting or Basal placement',
    },
    bestTiming: {
      type: String,
      default: 'During soil preparation and vegetative stage',
    },
    precautions: {
      type: [String],
      default: [],
    },
    averageCostPerKg: {
      type: Number,
      default: 10,
    },
    packageUnit: {
      type: String,
      default: '50 kg Bag',
    },
    isOrganic: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Fertilizer', fertilizerSchema);

const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    cropName: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
    },
    variety: {
      type: String,
      trim: true,
      default: '',
    },
    plantingDate: {
      type: Date,
      required: [true, 'Planting date is required'],
      default: Date.now,
    },
    landArea: {
      type: Number,
      required: [true, 'Land area is required'],
      min: [0.01, 'Area must be greater than 0'],
    },
    areaUnit: {
      type: String,
      enum: ['acres', 'hectares'],
      default: 'acres',
    },
    soilType: {
      type: String,
      required: [true, 'Soil type is required'],
      enum: ['Clayey', 'Sandy', 'Loamy', 'Black', 'Red', 'Alluvial', 'Laterite'],
    },
    growthStage: {
      type: String,
      required: [true, 'Growth stage is required'],
      enum: ['Germination', 'Vegetative', 'Flowering', 'Fruiting', 'Harvesting'],
      default: 'Vegetative',
    },
    irrigationMethod: {
      type: String,
      required: [true, 'Irrigation method is required'],
      enum: ['Drip', 'Sprinkler', 'Flood', 'Rainfed'],
      default: 'Drip',
    },
    status: {
      type: String,
      enum: ['active', 'harvested', 'archived'],
      default: 'active',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Crop', cropSchema);

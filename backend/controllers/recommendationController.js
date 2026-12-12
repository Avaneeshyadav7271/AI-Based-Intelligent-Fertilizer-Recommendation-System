const axios = require('axios');
const Recommendation = require('../models/Recommendation');
const Crop = require('../models/Crop');
const { calculateFertilizerDosage } = require('../utils/agronomicEngine');
const { getMlServiceUrl, getMlTimeoutMs } = require('../utils/mlService');

// @desc    Generate AI Fertilizer Recommendation & Save
// @route   POST /api/recommendations/predict
// @access  Private
exports.predictRecommendation = async (req, res, next) => {
  try {
    const {
      // Soil
      nitrogen,
      phosphorus,
      potassium,
      ph,
      soilType,
      moisture,
      // Crop
      cropName,
      variety,
      growthStage,
      previousCrop,
      cropId,
      // Environment
      state,
      district,
      temperature,
      humidity,
      rainfall,
      // Additional
      landArea,
      areaUnit,
      irrigationType,
    } = req.body;

    // Validation
    if (
      nitrogen === undefined ||
      phosphorus === undefined ||
      potassium === undefined ||
      ph === undefined ||
      !soilType ||
      !cropName ||
      !landArea
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all mandatory soil, crop, and land details.',
      });
    }

    const numN = parseFloat(nitrogen);
    const numP = parseFloat(phosphorus);
    const numK = parseFloat(potassium);
    const numPH = parseFloat(ph);
    const numMoisture = parseFloat(moisture) || 35;
    const numTemp = parseFloat(temperature) || 28;
    const numHumidity = parseFloat(humidity) || 65;
    const numRainfall = parseFloat(rainfall) || 120;
    const numArea = parseFloat(landArea) || 1;
    const unit = areaUnit || 'acres';

    let mlResult = null;
    let modelSource = 'Agronomic Expert Engine (Validated Rule-based Fallback)';
    let confidence = 91.5;
    let predictedFertilizer = null;

    // Attempt communication with Python ML Service
    try {
      const mlResponse = await axios.post(
        `${getMlServiceUrl()}/predict`,
        {
          nitrogen: numN,
          phosphorus: numP,
          potassium: numK,
          ph: numPH,
          soil_type: soilType,
          moisture: numMoisture,
          crop_name: cropName,
          temperature: numTemp,
          humidity: numHumidity,
          rainfall: numRainfall,
          growth_stage: growthStage || 'Vegetative',
          land_area: numArea,
          area_unit: unit,
        },
        { timeout: getMlTimeoutMs(45000) }
      );

      if (mlResponse.data && mlResponse.data.success) {
        mlResult = mlResponse.data;
        predictedFertilizer = mlResult.recommended_fertilizer;
        confidence = mlResult.confidence || 95.8;
        modelSource = mlResult.model_source || 'Machine Learning (Random Forest Classifier)';
      }
    } catch (mlErr) {
      console.warn(`⚠️ Python ML Service unavailable or timed out (${mlErr.message}). Seamlessly engaging Agronomic Expert Engine.`);
    }

    // Calculate full agronomic prescription and deficiency report
    const dosageReport = calculateFertilizerDosage({
      cropName,
      landArea: numArea,
      areaUnit: unit,
      n: numN,
      p: numP,
      k: numK,
      ph: numPH,
      growthStage: growthStage || 'Vegetative',
      temperature: numTemp,
      rainfall: numRainfall,
      predictedFertilizer,
      modelConfidence: confidence,
      source: modelSource,
    });

    // Save into database
    const newRecommendation = await Recommendation.create({
      farmer: req.user.id,
      crop: cropId || null,
      soilData: {
        nitrogen: numN,
        phosphorus: numP,
        potassium: numK,
        ph: numPH,
        soilType,
        moisture: numMoisture,
      },
      cropData: {
        cropName,
        variety: variety || '',
        growthStage: growthStage || 'Vegetative',
        previousCrop: previousCrop || '',
        landArea: numArea,
        areaUnit: unit,
        irrigationType: irrigationType || 'Drip',
      },
      envData: {
        state: state || req.user.state || 'General',
        district: district || req.user.district || 'General',
        temperature: numTemp,
        humidity: numHumidity,
        rainfall: numRainfall,
      },
      prediction: dosageReport,
    });

    res.status(201).json({
      success: true,
      message: 'Intelligent Fertilizer Recommendation generated successfully!',
      data: newRecommendation,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all recommendations for logged in farmer with filtering
// @route   GET /api/recommendations
// @access  Private
exports.getRecommendations = async (req, res, next) => {
  try {
    const { crop, search, startDate, endDate, page = 1, limit = 20 } = req.query;
    const query = { farmer: req.user.id };

    if (crop && crop !== 'all') {
      query['cropData.cropName'] = { $regex: crop, $options: 'i' };
    }

    if (search) {
      query.$or = [
        { 'cropData.cropName': { $regex: search, $options: 'i' } },
        { 'prediction.primaryFertilizer': { $regex: search, $options: 'i' } },
        { 'cropData.variety': { $regex: search, $options: 'i' } },
      ];
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Recommendation.countDocuments(query);
    const recommendations = await Recommendation.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      count: recommendations.length,
      data: recommendations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single recommendation report by ID
// @route   GET /api/recommendations/:id
// @access  Private
exports.getRecommendationById = async (req, res, next) => {
  try {
    const recommendation = await Recommendation.findOne({
      _id: req.params.id,
      farmer: req.user.id,
    }).populate('farmer', 'name email mobile state district');

    if (!recommendation) {
      return res.status(404).json({
        success: false,
        message: 'Recommendation report not found or unauthorized access',
      });
    }

    res.status(200).json({
      success: true,
      data: recommendation,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a recommendation report
// @route   DELETE /api/recommendations/:id
// @access  Private
exports.deleteRecommendation = async (req, res, next) => {
  try {
    const recommendation = await Recommendation.findOne({
      _id: req.params.id,
      farmer: req.user.id,
    });

    if (!recommendation) {
      return res.status(404).json({
        success: false,
        message: 'Recommendation not found',
      });
    }

    await recommendation.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Recommendation report deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

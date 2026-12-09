const Crop = require('../models/Crop');
const Recommendation = require('../models/Recommendation');

// @desc    Get all crops for logged in farmer
// @route   GET /api/crops
// @access  Private
exports.getCrops = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const query = { farmer: req.user.id };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { cropName: { $regex: search, $options: 'i' } },
        { variety: { $regex: search, $options: 'i' } },
      ];
    }

    const crops = await Crop.find(query).sort({ createdAt: -1 });

    // Aggregate summary stats
    const totalLandArea = crops.reduce((sum, c) => sum + (c.landArea || 0), 0);

    res.status(200).json({
      success: true,
      count: crops.length,
      totalLandArea: Math.round(totalLandArea * 100) / 100,
      data: crops,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single crop with recommendation history
// @route   GET /api/crops/:id
// @access  Private
exports.getCropById = async (req, res, next) => {
  try {
    const crop = await Crop.findOne({ _id: req.params.id, farmer: req.user.id });

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: 'Crop record not found or unauthorized access',
      });
    }

    const recommendations = await Recommendation.find({
      farmer: req.user.id,
      $or: [{ crop: crop._id }, { 'cropData.cropName': crop.cropName }],
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        crop,
        recommendationHistory: recommendations,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new crop
// @route   POST /api/crops
// @access  Private
exports.createCrop = async (req, res, next) => {
  try {
    const {
      cropName,
      variety,
      plantingDate,
      landArea,
      areaUnit,
      soilType,
      growthStage,
      irrigationMethod,
      notes,
    } = req.body;

    if (!cropName || !landArea || !soilType || !growthStage) {
      return res.status(400).json({
        success: false,
        message: 'Please provide crop name, land area, soil type, and growth stage',
      });
    }

    const crop = await Crop.create({
      farmer: req.user.id,
      cropName,
      variety: variety || '',
      plantingDate: plantingDate || Date.now(),
      landArea: parseFloat(landArea),
      areaUnit: areaUnit || req.user.areaUnit || 'acres',
      soilType,
      growthStage,
      irrigationMethod: irrigationMethod || 'Drip',
      notes: notes || '',
    });

    res.status(201).json({
      success: true,
      message: 'Crop successfully added to your farm management portfolio!',
      data: crop,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update crop
// @route   PUT /api/crops/:id
// @access  Private
exports.updateCrop = async (req, res, next) => {
  try {
    let crop = await Crop.findOne({ _id: req.params.id, farmer: req.user.id });

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found or you are not authorized to edit it',
      });
    }

    crop = await Crop.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Crop details updated successfully',
      data: crop,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete crop
// @route   DELETE /api/crops/:id
// @access  Private
exports.deleteCrop = async (req, res, next) => {
  try {
    const crop = await Crop.findOne({ _id: req.params.id, farmer: req.user.id });

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found',
      });
    }

    await crop.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Crop removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

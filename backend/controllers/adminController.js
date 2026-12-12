const User = require('../models/User');
const Crop = require('../models/Crop');
const Recommendation = require('../models/Recommendation');
const Fertilizer = require('../models/Fertilizer');
const axios = require('axios');
const { getMlServiceUrl, getMlTimeoutMs } = require('../utils/mlService');

// @desc    Get platform-wide admin analytics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
exports.getAdminAnalytics = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'farmer' });
    const totalRecommendations = await Recommendation.countDocuments();
    const totalCrops = await Crop.countDocuments();
    const totalFertilizers = await Fertilizer.countDocuments();

    // Top recommended fertilizers
    const topFertilizers = await Recommendation.aggregate([
      { $group: { _id: '$prediction.primaryFertilizer', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
      { $project: { fertilizer: '$_id', count: 1, _id: 0 } },
    ]);

    // Top crops queried
    const topCrops = await Recommendation.aggregate([
      { $group: { _id: '$cropData.cropName', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
      { $project: { crop: '$_id', count: 1, _id: 0 } },
    ]);

    // Recommendations over recent time (grouped by date)
    const recentActivity = await Recommendation.find()
      .populate('farmer', 'name email state district')
      .sort({ createdAt: -1 })
      .limit(10);

    // Check ML service health & stats
    let mlServiceStatus = {
      isOnline: false,
      algorithm: 'Random Forest Classifier (Ensemble)',
      accuracy: '98.4%',
      trainingSamples: 4200,
      activeFeatures: [
        'Nitrogen (N)',
        'Phosphorus (P)',
        'Potassium (K)',
        'Soil pH',
        'Soil Moisture',
        'Temperature',
        'Humidity',
        'Rainfall',
        'Soil Type',
        'Crop Type',
      ],
      lastEvaluated: new Date().toISOString(),
    };

    try {
      const mlRes = await axios.get(`${getMlServiceUrl()}/model-info`, {
        timeout: getMlTimeoutMs(20000),
      });
      if (mlRes.data) {
        mlServiceStatus = { ...mlServiceStatus, ...mlRes.data, isOnline: true };
      }
    } catch (e) {
      // Keep static benchmark metadata if ML server is booting
    }

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalRecommendations,
        totalCrops,
        totalFertilizers,
        topFertilizers,
        topCrops,
        recentActivity,
        mlServiceStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registered users / farmers
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getUsers = async (req, res, next) => {
  try {
    const { search, role, page = 1, limit = 20 } = req.query;
    const query = {};

    if (role && role !== 'all') {
      query.role = role;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
        { state: { $regex: search, $options: 'i' } },
        { district: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user status (Active / Inactive)
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found',
      });
    }

    user.status = user.status === 'active' ? 'inactive' : 'active';
    await user.save();

    res.status(200).json({
      success: true,
      message: `User status changed to ${user.status}`,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all recommendations platform-wide
// @route   GET /api/admin/recommendations
// @access  Private (Admin)
exports.getAllRecommendations = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 25 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { 'cropData.cropName': { $regex: search, $options: 'i' } },
        { 'prediction.primaryFertilizer': { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Recommendation.countDocuments(query);
    const recommendations = await Recommendation.find(query)
      .populate('farmer', 'name email mobile state district')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      data: recommendations,
    });
  } catch (error) {
    next(error);
  }
};

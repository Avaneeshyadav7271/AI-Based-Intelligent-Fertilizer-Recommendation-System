const Fertilizer = require('../models/Fertilizer');

// @desc    Get all fertilizers from knowledge catalog
// @route   GET /api/fertilizers
// @access  Public (or Private)
exports.getFertilizers = async (req, res, next) => {
  try {
    const { category, search, isOrganic } = req.query;
    const query = {};

    if (category && category !== 'all') {
      query.category = category;
    }

    if (isOrganic !== undefined) {
      query.isOrganic = isOrganic === 'true';
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { npkRatio: { $regex: search, $options: 'i' } },
      ];
    }

    const fertilizers = await Fertilizer.find(query).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: fertilizers.length,
      data: fertilizers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single fertilizer detail
// @route   GET /api/fertilizers/:id
// @access  Public (or Private)
exports.getFertilizerById = async (req, res, next) => {
  try {
    const fertilizer = await Fertilizer.findById(req.params.id);

    if (!fertilizer) {
      return res.status(404).json({
        success: false,
        message: 'Fertilizer entry not found',
      });
    }

    res.status(200).json({
      success: true,
      data: fertilizer,
    });
  } catch (error) {
    next(error);
  }
};

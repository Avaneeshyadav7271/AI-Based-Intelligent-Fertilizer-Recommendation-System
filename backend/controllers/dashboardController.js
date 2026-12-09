const Recommendation = require('../models/Recommendation');
const Crop = require('../models/Crop');

// @desc    Get aggregated dashboard stats for farmer
// @route   GET /api/dashboard/stats
// @access  Private
exports.getDashboardStats = async (req, res, next) => {
  try {
    const farmerId = req.user.id;

    // Total recommendations count
    const totalRecommendations = await Recommendation.countDocuments({ farmer: farmerId });

    // Total registered crops count
    const totalCrops = await Crop.countDocuments({ farmer: farmerId, status: 'active' });

    // Recent 5 recommendations
    const recentRecommendations = await Recommendation.find({ farmer: farmerId })
      .sort({ createdAt: -1 })
      .limit(5);

    // Calculate Average N, P, K, pH from farmer's recommendations
    const soilAverages = await Recommendation.aggregate([
      { $match: { farmer: req.user._id } },
      {
        $group: {
          _id: null,
          avgN: { $avg: '$soilData.nitrogen' },
          avgP: { $avg: '$soilData.phosphorus' },
          avgK: { $avg: '$soilData.potassium' },
          avgPH: { $avg: '$soilData.ph' },
          avgMoisture: { $avg: '$soilData.moisture' },
        },
      },
    ]);

    const avgN = soilAverages.length > 0 ? Math.round(soilAverages[0].avgN * 10) / 10 : 38;
    const avgP = soilAverages.length > 0 ? Math.round(soilAverages[0].avgP * 10) / 10 : 22;
    const avgK = soilAverages.length > 0 ? Math.round(soilAverages[0].avgK * 10) / 10 : 48;
    const avgPH = soilAverages.length > 0 ? Math.round(soilAverages[0].avgPH * 10) / 10 : 6.8;
    const avgMoisture = soilAverages.length > 0 ? Math.round(soilAverages[0].avgMoisture * 10) / 10 : 42;

    // Crop Distribution (for pie/doughnut chart)
    const cropDistribution = await Crop.aggregate([
      { $match: { farmer: req.user._id } },
      { $group: { _id: '$cropName', count: { $sum: 1 }, totalArea: { $sum: '$landArea' } } },
      { $project: { name: '$_id', count: 1, totalArea: 1, _id: 0 } },
    ]);

    // Fertilizer Usage Breakdown (from prescriptions)
    const fertilizerDistribution = await Recommendation.aggregate([
      { $match: { farmer: req.user._id } },
      { $group: { _id: '$prediction.primaryFertilizer', count: { $sum: 1 } } },
      { $project: { name: '$_id', count: 1, _id: 0 } },
    ]);

    // Nutrient comparison for Recharts bar/radar chart
    // Compares farmer's average vs agronomic benchmark
    const nutrientComparison = [
      { nutrient: 'Nitrogen (N)', current: avgN, optimalMin: 35, optimalMax: 65, unit: 'kg/ha' },
      { nutrient: 'Phosphorus (P)', current: avgP, optimalMin: 15, optimalMax: 35, unit: 'kg/ha' },
      { nutrient: 'Potassium (K)', current: avgK, optimalMin: 40, optimalMax: 75, unit: 'kg/ha' },
      { nutrient: 'Soil pH', current: avgPH, optimalMin: 6.0, optimalMax: 7.5, unit: 'pH' },
    ];

    // Soil Health Score Index (0 - 100)
    let healthScore = 75;
    if (avgPH >= 6.0 && avgPH <= 7.5) healthScore += 10;
    if (avgN >= 30 && avgN <= 70) healthScore += 8;
    if (avgP >= 15 && avgP <= 40) healthScore += 4;
    if (avgK >= 35 && avgK <= 80) healthScore += 3;
    healthScore = Math.min(98, healthScore);

    // Dynamic Seasonal Farming Tips
    const farmingTips = [
      {
        id: 1,
        title: 'Split Urea Applications',
        tip: 'Never apply full urea dose at sowing. Apply in 2-3 splits to reduce nitrogen volatilization and leaching.',
        category: 'Fertilizer Best Practice',
      },
      {
        id: 2,
        title: 'Deep Placement for Phosphorus',
        tip: 'Phosphorus moves very slowly in soil. Always place DAP or SSP 5 cm below the seed line for optimal root uptake.',
        category: 'Nutrient Efficiency',
      },
      {
        id: 3,
        title: 'Zinc and Phosphorus Caution',
        tip: 'Avoid mixing Zinc Sulphate directly with DAP in the same bag; they form insoluble zinc phosphate precipitates.',
        category: 'Precautions',
      },
      {
        id: 4,
        title: 'Organic Matter Multiplication',
        tip: 'Applying 5 tons of well-rotted FYM or Vermicompost increases soil cation exchange capacity and moisture retention.',
        category: 'Soil Health',
      },
    ];

    res.status(200).json({
      success: true,
      stats: {
        farmerName: req.user.name,
        totalRecommendations,
        totalCrops,
        soilHealthIndex: healthScore,
        averages: {
          nitrogen: avgN,
          phosphorus: avgP,
          potassium: avgK,
          ph: avgPH,
          moisture: avgMoisture,
        },
        nutrientComparison,
        cropDistribution: cropDistribution.length > 0 ? cropDistribution : [
          { name: 'Rice', count: 1, totalArea: 2.5 },
          { name: 'Wheat', count: 1, totalArea: 1.5 }
        ],
        fertilizerDistribution: fertilizerDistribution.length > 0 ? fertilizerDistribution : [
          { name: 'Urea', count: 3 },
          { name: 'DAP', count: 2 },
          { name: 'MOP', count: 1 }
        ],
        recentRecommendations,
        farmingTips,
      },
    });
  } catch (error) {
    next(error);
  }
};

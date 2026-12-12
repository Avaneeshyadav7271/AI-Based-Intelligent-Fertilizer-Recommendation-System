const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Fertilizer = require('../models/Fertilizer');

const INITIAL_FERTILIZERS = [
  {
    name: 'Urea (Prilled / Granular)',
    category: 'Nitrogenous',
    npkRatio: '46:0:0',
    nitrogenPercent: 46,
    phosphorusPercent: 0,
    potassiumPercent: 0,
    secondaryNutrients: [],
    description: 'The most concentrated solid nitrogenous fertilizer. Rapidly hydrolyzed by soil urease into ammonium and nitrate ions for swift crop uptake.',
    soilTypesSuitable: ['All Soil Types', 'Alluvial', 'Black', 'Loamy', 'Clayey'],
    suitableCrops: ['Rice', 'Wheat', 'Maize', 'Sugarcane', 'Cotton', 'Millets'],
    applicationMethod: 'Split surface broadcasting followed by immediate incorporation or light irrigation',
    bestTiming: 'Split across basal, active vegetative tillering, and panicle initiation stages',
    precautions: [
      'Do not apply on waterlogged fields to avoid nitrate leaching and denitrification',
      'Avoid broadcasting during hot sunny afternoons to reduce ammonia gas volatilization',
    ],
    averageCostPerKg: 6,
    packageUnit: '45 kg Bag',
    isOrganic: false,
  },
  {
    name: 'DAP (Di-Ammonium Phosphate)',
    category: 'Phosphatic',
    npkRatio: '18:46:0',
    nitrogenPercent: 18,
    phosphorusPercent: 46,
    potassiumPercent: 0,
    secondaryNutrients: [],
    description: 'Premier source of plant-available water-soluble phosphorus with starter nitrogen. Vital for prolific primary and secondary root proliferation.',
    soilTypesSuitable: ['All Soil Types', 'Neutral to Moderately Acidic Soils'],
    suitableCrops: ['Wheat', 'Rice', 'Pulses', 'Potato', 'Mustard', 'Soybean'],
    applicationMethod: 'Deep basal band placement 5 cm below and to the side of seed furrow',
    bestTiming: '100% basal application during final field preparation or seed drilling',
    precautions: [
      'Do not blend with Zinc Sulphate in same hoppers as it precipitates insoluble zinc phosphate',
      'Avoid surface broadcasting without soil cover as phosphorus cannot move downward easily',
    ],
    averageCostPerKg: 27,
    packageUnit: '50 kg Bag',
    isOrganic: false,
  },
  {
    name: 'MOP (Muriate of Potash / Potassium Chloride)',
    category: 'Potassic',
    npkRatio: '0:0:60',
    nitrogenPercent: 0,
    phosphorusPercent: 0,
    potassiumPercent: 60,
    secondaryNutrients: ['Chlorine (47%)'],
    description: 'High-potency potassium carrier essential for stomatal regulation, disease/lodging resistance, carbohydrate synthesis, and heavy grain filling.',
    soilTypesSuitable: ['All Soil Types', 'Sandy', 'Loamy', 'Black', 'Red'],
    suitableCrops: ['Rice', 'Sugarcane', 'Maize', 'Cotton', 'Millets', 'Wheat'],
    applicationMethod: 'Basal placement or split top-dressing in light sandy soils',
    bestTiming: 'Basal at sowing, with a second split at flowering for long-duration crops',
    precautions: [
      'Avoid excessive application on chloride-sensitive cash crops like tobacco and grapes',
      'Store in dry airtight rooms to prevent hygroscopic caking',
    ],
    averageCostPerKg: 34,
    packageUnit: '50 kg Bag',
    isOrganic: false,
  },
  {
    name: 'NPK 10-26-26 (Gromor Complex)',
    category: 'Complex/NPK',
    npkRatio: '10:26:26',
    nitrogenPercent: 10,
    phosphorusPercent: 26,
    potassiumPercent: 26,
    secondaryNutrients: [],
    description: 'High phosphatic and potassic complex fertilizer ideal for root development, drought tolerance, and heavy pod/grain setting.',
    soilTypesSuitable: ['Alluvial', 'Black Soil', 'Red Loam', 'Clayey'],
    suitableCrops: ['Sugarcane', 'Potato', 'Cotton', 'Oilseeds', 'Vegetables', 'Pulses'],
    applicationMethod: 'Basal application at sowing or planting zone placement',
    bestTiming: 'At planting or early vegetative phase',
    precautions: ['Keep bags sealed tightly away from moisture'],
    averageCostPerKg: 29,
    packageUnit: '50 kg Bag',
    isOrganic: false,
  },
  {
    name: 'NPK 12-32-16 Complex',
    category: 'Complex/NPK',
    npkRatio: '12:32:16',
    nitrogenPercent: 12,
    phosphorusPercent: 32,
    potassiumPercent: 16,
    secondaryNutrients: [],
    description: 'Balanced compound fertilizer suited for early establishment of high-yielding cereal crops and tubers.',
    soilTypesSuitable: ['Loamy', 'Alluvial', 'Black'],
    suitableCrops: ['Wheat', 'Rice', 'Maize', 'Potato'],
    applicationMethod: 'Drill application at seed bed preparation',
    bestTiming: 'Sowing time basal placement',
    precautions: ['Use within one season of bag opening'],
    averageCostPerKg: 30,
    packageUnit: '50 kg Bag',
    isOrganic: false,
  },
  {
    name: 'NPK 20-20-0 + 13% Sulfur (Ammonium Phosphate Sulfate)',
    category: 'Complex/NPK',
    npkRatio: '20:20:0',
    nitrogenPercent: 20,
    phosphorusPercent: 20,
    potassiumPercent: 0,
    secondaryNutrients: ['Sulfur (13%)'],
    description: 'Exceptional fertilizer for sulfur-demanding oilseed and pulse crops. Contains ammoniacal nitrogen and water-soluble phosphate.',
    soilTypesSuitable: ['Sulfur deficient soils', 'Black', 'Alluvial', 'Sandy Loam'],
    suitableCrops: ['Mustard', 'Soybean', 'Groundnut', 'Sunflower', 'Pulses', 'Wheat'],
    applicationMethod: 'Basal placement at planting and early vegetative top dressing',
    bestTiming: 'At sowing time',
    precautions: ['Check soil test potassium before omitting potassic fertilizers'],
    averageCostPerKg: 25,
    packageUnit: '50 kg Bag',
    isOrganic: false,
  },
  {
    name: 'Single Super Phosphate (SSP 0:16:0 + 11% S + 19% Ca)',
    category: 'Phosphatic',
    npkRatio: '0:16:0',
    nitrogenPercent: 0,
    phosphorusPercent: 16,
    potassiumPercent: 0,
    secondaryNutrients: ['Sulfur (11%)', 'Calcium (19%)'],
    description: 'Multi-nutrient phosphorus source supplying vital secondary nutrients (Sulfur & Calcium) at economical cost.',
    soilTypesSuitable: ['Neutral', 'Alkaline', 'Red and Laterite Soils'],
    suitableCrops: ['Groundnut', 'Mustard', 'Pulses', 'Potato', 'Sugarcane'],
    applicationMethod: 'Band placement near roots',
    bestTiming: 'Pre-sowing land preparation',
    precautions: ['Apply closer to root zone as phosphate does not migrate far in soil'],
    averageCostPerKg: 11,
    packageUnit: '50 kg Bag',
    isOrganic: false,
  },
  {
    name: 'Zinc Sulphate Heptahydrate (Zn 21%, S 10%)',
    category: 'Micronutrient',
    npkRatio: '0:0:0',
    nitrogenPercent: 0,
    phosphorusPercent: 0,
    potassiumPercent: 0,
    secondaryNutrients: ['Zinc (21%)', 'Sulfur (10%)'],
    description: 'Primary micronutrient fertilizer to cure Khaira disease in paddy and white bud in maize. Enhances auxin hormone synthesis.',
    soilTypesSuitable: ['Alkaline', 'Calcareous', 'Intensively Cropped Soils'],
    suitableCrops: ['Rice (Paddy)', 'Maize', 'Wheat', 'Citrus', 'Cotton'],
    applicationMethod: 'Soil application at 25 kg/ha or foliar spray (0.5% with 0.25% lime)',
    bestTiming: 'Soil basal application once every 2-3 crop seasons',
    precautions: ['Never mix directly with phosphate fertilizers like DAP/SSP'],
    averageCostPerKg: 55,
    packageUnit: '25 kg Bag',
    isOrganic: false,
  },
  {
    name: 'Enriched Vermicompost (Organic Bio-fertilizer)',
    category: 'Organic Bio-fertilizer',
    npkRatio: '1.5:1.0:1.5',
    nitrogenPercent: 1.5,
    phosphorusPercent: 1.0,
    potassiumPercent: 1.5,
    secondaryNutrients: ['Humic Acid', 'Beneficial Microbes', 'Zinc', 'Iron', 'Boron'],
    description: 'Earthworm-digested organic manure rich in humic compounds, beneficial bacteria, actinomycetes, and micronutrients.',
    soilTypesSuitable: ['All Soil Types', 'Degraded Soils', 'Sandy Soils'],
    suitableCrops: ['All Horticulture, Cereal, Vegetable, and Cash Crops'],
    applicationMethod: 'Broadcast and shallow incorporation before planting',
    bestTiming: 'During final land ploughing and around plant basin',
    precautions: ['Store shaded under mulch to keep beneficial earthworm microorganisms alive'],
    averageCostPerKg: 8,
    packageUnit: '50 kg Bag',
    isOrganic: true,
  },
];

const seedDatabase = async () => {
  try {
    // 1. Seed Fertilizers if empty
    const fertCount = await Fertilizer.countDocuments();
    if (fertCount === 0) {
      console.log('🌱 Seeding initial Fertilizer Database catalog...');
      await Fertilizer.insertMany(INITIAL_FERTILIZERS);
      console.log(`✅ Seeded ${INITIAL_FERTILIZERS.length} fertilizers into database.`);
    }

    // 2. Seed Default Admin & Demo Farmer (can be disabled via SEED_DEMO_USERS=false)
    if (process.env.SEED_DEMO_USERS !== 'false') {
      const adminExists = await User.findOne({ email: 'admin@agrofert.ai' });
      if (!adminExists) {
        console.log('👤 Seeding default Admin user (admin@agrofert.ai)...');
        await User.create({
          name: 'AgroFert System Administrator',
          email: 'admin@agrofert.ai',
          mobile: '+91 9876543210',
          password: 'AdminPassword@123',
          state: 'New Delhi',
          district: 'Central Delhi',
          role: 'admin',
          landArea: 10,
          areaUnit: 'acres',
        });
        console.log('✅ Default Admin user seeded.');
      }

      const demoFarmerExists = await User.findOne({ email: 'farmer@agrofert.ai' });
      if (!demoFarmerExists) {
        console.log('🌾 Seeding demo Farmer user (farmer@agrofert.ai)...');
        await User.create({
          name: 'Ramesh Patel',
          email: 'farmer@agrofert.ai',
          mobile: '+91 9876501234',
          password: 'FarmerPassword@123',
          state: 'Punjab',
          district: 'Ludhiana',
          role: 'farmer',
          landArea: 3.5,
          areaUnit: 'acres',
        });
        console.log('✅ Demo Farmer user seeded.');
      }
    }
  } catch (err) {
    console.error('Seed execution error:', err.message);
  }
};

module.exports = seedDatabase;

if (require.main === module) {
  const path = require('path');
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
  const { connectDB } = require('../config/db');

  connectDB()
    .then(() => seedDatabase())
    .then(() => mongoose.connection.close())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(`❌ Seed failed: ${err.message}`);
      process.exit(1);
    });
}

const express = require('express');
const router = express.Router();
const {
  predictRecommendation,
  getRecommendations,
  getRecommendationById,
  deleteRecommendation,
} = require('../controllers/recommendationController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/predict', predictRecommendation);
router.get('/', getRecommendations);
router.route('/:id').get(getRecommendationById).delete(deleteRecommendation);

module.exports = router;

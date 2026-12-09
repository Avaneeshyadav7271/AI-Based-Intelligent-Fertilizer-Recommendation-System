const express = require('express');
const router = express.Router();
const {
  getAdminAnalytics,
  getUsers,
  toggleUserStatus,
  getAllRecommendations,
} = require('../controllers/adminController');
const { protect, authorizeAdmin } = require('../middleware/auth');

router.use(protect, authorizeAdmin);

router.get('/analytics', getAdminAnalytics);
router.get('/users', getUsers);
router.put('/users/:id/status', toggleUserStatus);
router.get('/recommendations', getAllRecommendations);

module.exports = router;

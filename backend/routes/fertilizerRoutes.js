const express = require('express');
const router = express.Router();
const {
  getFertilizers,
  getFertilizerById,
} = require('../controllers/fertilizerController');

router.get('/', getFertilizers);
router.get('/:id', getFertilizerById);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  getMyMealStatus,
  toggleMealStatus,
  getAllBoardersStatus,
  toggleNextAvailableMeal
} = require('../controllers/mealController');
const { protect } = require('../middleware/authMiddleware');

// All these routes are protected and require a valid token
router.route('/').get(protect, getMyMealStatus);
router.route('/toggle').put(protect, toggleMealStatus);
router.route('/all').get(protect, getAllBoardersStatus);
router.route('/toggle-next').put(protect, toggleNextAvailableMeal);

module.exports = router;
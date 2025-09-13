const express = require('express');
const router = express.Router();
const {
  addGuestMeal,
  getMyGuestMeals,
  getAllGuestMeals,
} = require('../controllers/guestMealController');
const { protect } = require('../middleware/authMiddleware');
const { adminProtect } = require('../middleware/roleMiddleware');

// Logged-in users can add a guest meal
router.route('/').post(protect, addGuestMeal);

// Logged-in users can see their own guest meal history
router.route('/my').get(protect, getMyGuestMeals);

// Only Admins/Managers can see all guest meals
router.route('/all').get(protect, adminProtect, getAllGuestMeals);

module.exports = router;
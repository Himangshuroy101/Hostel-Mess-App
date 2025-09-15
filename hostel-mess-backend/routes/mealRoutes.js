// const express = require('express');
// const router = express.Router();
// const {
//   getMyMealStatus,
//   toggleMealStatus,
//   getAllBoardersStatus,
//   toggleNextAvailableMeal
// } = require('../controllers/mealController');
// const { protect } = require('../middleware/authMiddleware');

// // All these routes are protected and require a valid token
// router.route('/').get(protect, getMyMealStatus);
// router.route('/toggle').put(protect, toggleMealStatus);
// router.route('/all').get(protect, getAllBoardersStatus);
// router.route('/toggle-next').put(protect, toggleNextAvailableMeal);

// module.exports = router;

const express = require('express');
const router = express.Router();
const {
  toggleOverallMealStatus,
  getMealCounts,
  getAllBoardersStatus,
  
} = require('../controllers/mealController');
const { protect } = require('../middleware/authMiddleware');

// Route for the new single toggle switch
router.route('/toggle-overall').put(protect, toggleOverallMealStatus);

// Route to get the accurate meal counts
router.route('/counts').get(protect, getMealCounts);

// Route to get the list of all boarders with their "isCounted" status
router.route('/all').get(protect, getAllBoardersStatus);

// router.route('/off-records').get(protect, getMealOffRecords);

module.exports = router;
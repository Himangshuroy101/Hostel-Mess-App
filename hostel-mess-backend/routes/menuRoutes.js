const express = require('express');
const router = express.Router();
const { setMenu, getMenuByDate } = require('../controllers/menuController');
const { protect } = require('../middleware/authMiddleware');
const { adminProtect } = require('../middleware/roleMiddleware');

// @route   GET /api/menu
// Anyone logged in can view the menu
router.route('/').get(protect, getMenuByDate);

// @route   POST /api/menu
// ONLY Managers or Admins can set the menu. Note the chain of middleware.
router.route('/').post(protect, adminProtect, setMenu);

module.exports = router;
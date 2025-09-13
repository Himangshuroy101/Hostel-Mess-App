const express = require('express');
const router = express.Router();
const { scheduleShutdown, getSystemStatus } = require('../controllers/systemController');
const { protect } = require('../middleware/authMiddleware');
const { adminProtect } = require('../middleware/roleMiddleware');

// Only Admins can schedule a shutdown
router.route('/shutdown').post(protect, adminProtect, scheduleShutdown);

// Any logged-in user can check the system status
router.route('/status').get(protect, getSystemStatus);

module.exports = router;
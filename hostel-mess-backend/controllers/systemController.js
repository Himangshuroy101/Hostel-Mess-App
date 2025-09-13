const Shutdown = require('../models/Shutdown');

// @desc    Schedule a mess shutdown
// @route   POST /api/system/shutdown
// @access  Private/Admin
const scheduleShutdown = async (req, res) => {
  const { startDate, endDate, reason } = req.body;

  if (!startDate || !endDate) {
    return res.status(400).json({ msg: 'Start date and end date are required' });
  }

  try {
    const newShutdown = new Shutdown({
      startDate,
      endDate,
      reason,
      createdBy: req.user.id,
    });

    await newShutdown.save();
    res.status(201).json(newShutdown);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Get the current shutdown status
// @route   GET /api/system/status
// @access  Private
const getSystemStatus = async (req, res) => {
    try {
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        const activeShutdown = await Shutdown.findOne({
            startDate: { $lte: today },
            endDate: { $gte: today },
        });

        if (activeShutdown) {
            return res.json({
                isMessActive: false,
                shutdownDetails: activeShutdown,
            });
        }

        res.json({ isMessActive: true });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};


module.exports = {
  scheduleShutdown,
  getSystemStatus
};
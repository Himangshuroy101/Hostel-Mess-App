const User = require('../models/User');
// const { zonedTimeToUtc, utcToZonedTime, format } = require('date-fns-tz');
const dateFnsTz = require('date-fns-tz');
const Shutdown = require('../models/Shutdown');

// @desc    Get the meal status for the logged-in user
// @route   GET /api/meals
// @access  Private
const getMyMealStatus = async (req, res) => {
  try {
    // req.user is attached from the 'protect' middleware
    res.json(req.user.mealStatus);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Toggle the meal status for the logged-in user
// @route   PUT /api/meals/toggle
// @access  Private
const toggleMealStatus = async (req, res) => {
  // --- Shutdown Check ---
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const activeShutdown = await Shutdown.findOne({
      startDate: { $lte: today },
      endDate: { $gte: today },
  });

  if (activeShutdown) {
      return res.status(403).json({ msg: `Mess is closed from ${activeShutdown.startDate.toDateString()} to ${activeShutdown.endDate.toDateString()}` });
  }
  // --- End of Shutdown Check ---
  
  const { mealType, status } = req.body; // mealType will be 'lunch' or 'dinner', status will be true or false

  // Validate input
  if (!['lunch', 'dinner'].includes(mealType) || typeof status !== 'boolean') {
    return res.status(400).json({ msg: 'Invalid request body' });
  }

  // --- Cut-off Time Logic ---
  const timeZone = 'Asia/Kolkata';
  const now = new Date();
  // const zonedNow = utcToZonedTime(now, timeZone);
  const zonedNow = dateFnsTz.toZonedTime(now, timeZone);
  // const currentHour = parseInt(format(zonedNow, 'H', { timeZone }));
  const currentHour = parseInt(dateFnsTz.format(zonedNow, 'H', { timeZone }));
  const lunchCutOff = 7; // 7 AM
  const dinnerCutOff = 17; // 5 PM

  if (mealType === 'lunch' && currentHour >= lunchCutOff) {
    return res.status(403).json({ msg: `Cut-off time for lunch (7 AM) has passed.` });
  }

  if (mealType === 'dinner' && currentHour >= dinnerCutOff) {
    return res.status(403).json({ msg: `Cut-off time for dinner (5 PM) has passed.` });
  }
  // --- End of Cut-off Time Logic ---

  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    // Update the meal status
    user.mealStatus[mealType].on = status;
    // Add this line to record the time of the change
    user.mealStatus[mealType].lastUpdated = new Date();

    await user.save();
    res.json(user.mealStatus);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// NEW: Toggles the status for the next available meal based on cut-off times
// REPLACE your existing function with this one
const toggleNextAvailableMeal = async (req, res) => {
  try {
    const { mealType, status } = req.body;

    // --- Shutdown Check ---
    const todayForShutdown = new Date();
    todayForShutdown.setUTCHours(0, 0, 0, 0);
    const activeShutdown = await Shutdown.findOne({
        startDate: { $lte: todayForShutdown },
        endDate: { $gte: todayForShutdown },
    });

    if (activeShutdown) {
        return res.status(403).json({ msg: `Mess is closed from ${activeShutdown.startDate.toDateString()} to ${activeShutdown.endDate.toDateString()}` });
    }
    // --- End of Shutdown Check ---

    const timeZone = 'Asia/Kolkata';
    const now = new Date();
    const zonedNow = dateFnsTz.toZonedTime(now, timeZone);
    // THE FIX IS HERE: Added 'dateFnsTz.' before 'format'
    const currentHour = parseInt(dateFnsTz.format(zonedNow, 'H', { timeZone }));

    // Determine the target date (today or tomorrow)
    let targetDate = dateFnsTz.toZonedTime(new Date(), timeZone);
    if (mealType === 'lunch' && currentHour >= 7) {
      targetDate.setDate(targetDate.getDate() + 1);
    }
    if (mealType === 'dinner' && currentHour >= 17) {
      targetDate.setDate(targetDate.getDate() + 1);
    }
    targetDate.setHours(0, 0, 0, 0);

    // This part remains the same
    if (!status) { // Turning a meal OFF
      const MealOff = require('../models/MealOff'); // Make sure MealOff is required if not at top
      const existingOff = await MealOff.findOne({ userId: req.user.id, date: targetDate, mealType });
      if (!existingOff) {
        const newMealOff = new MealOff({ userId: req.user.id, date: targetDate, mealType });
        await newMealOff.save();
      }
    } else { // Turning a meal ON
      const MealOff = require('../models/MealOff'); // Make sure MealOff is required if not at top
      await MealOff.deleteOne({ userId: req.user.id, date: targetDate, mealType });
    }

    res.json({ msg: 'Next available meal status updated.' });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Get meal status for all boarders
// @route   GET /api/meals/all
// @access  Private
const getAllBoardersStatus = async (req, res) => {
    try {
        // FIX: Use the $in operator to find users where the role is 'Boarder' OR 'Manager'
        const boarders = await User.find({
            role: { $in: ['Boarder', 'Manager', 'Admin'] }
        }).select('name roomNumber mealStatus');

        res.json(boarders);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};


module.exports = {
  getMyMealStatus,
  toggleMealStatus,
  getAllBoardersStatus,
  toggleNextAvailableMeal,

};
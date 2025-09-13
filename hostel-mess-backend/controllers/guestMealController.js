const GuestMeal = require('../models/GuestMeal');
// const { utcToZonedTime, format } = require('date-fns-tz');
const dateFnsTz = require('date-fns-tz');
const Shutdown = require('../models/Shutdown');

// @desc    Add a new guest meal
// @route   POST /api/guestmeals
// @access  Private
const addGuestMeal = async (req, res) => {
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
    
  const { date, mealType } = req.body;

  if (!date || !mealType) {
    return res.status(400).json({ msg: 'Please provide a date and meal type' });
  }

  // --- Cut-off Time Logic ---
  const timeZone = 'Asia/Kolkata';
  const now = new Date();
  const zonedNow = dateFnsTz.toZonedTime(now, timeZone);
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
    const newGuestMeal = new GuestMeal({
      boarderId: req.user.id,
      date,
      mealType,
      cost: process.env.GUEST_MEAL_COST,
    });

    const guestMeal = await newGuestMeal.save();
    res.status(201).json(guestMeal);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Get all guest meals for the logged-in user
// @route   GET /api/guestmeals/my
// @access  Private
const getMyGuestMeals = async (req, res) => {
  try {
    const guestMeals = await GuestMeal.find({ boarderId: req.user.id }).sort({ date: -1 });
    res.json(guestMeals);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Get all guest meals (for Admins/Managers)
// @route   GET /api/guestmeals/all
// @access  Private/Admin/Manager
const getAllGuestMeals = async (req, res) => {
    try {
        const guestMeals = await GuestMeal.find()
            .populate('boarderId', 'name roomNumber') // Replace boarderId with user's name and roomNumber
            .sort({ date: -1 });
        res.json(guestMeals);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

module.exports = {
  addGuestMeal,
  getMyGuestMeals,
  getAllGuestMeals,
};
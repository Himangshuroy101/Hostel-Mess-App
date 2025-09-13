const Menu = require('../models/Menu');

// @desc    Set or update the menu for a specific date
// @route   POST /api/menu
// @access  Private/Manager/Admin
const setMenu = async (req, res) => {
  const { date, lunch, dinner } = req.body;

  if (!date || !lunch || !dinner) {
    return res.status(400).json({ msg: 'Please provide date, lunch, and dinner items' });
  }

  // Normalize the date to midnight UTC to ensure uniqueness per day
  const targetDate = new Date(date);
  targetDate.setUTCHours(0, 0, 0, 0);

  try {
    const menuData = {
      date: targetDate,
      lunch,
      dinner,
      createdBy: req.user.id,
    };

    // Find a menu for the target date and update it, or create it if it doesn't exist ('upsert')
    const menu = await Menu.findOneAndUpdate(
      { date: targetDate },
      menuData,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json(menu);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Get the menu for a specific date
// @route   GET /api/menu?date=YYYY-MM-DD
// @access  Private
const getMenuByDate = async (req, res) => {
  const { date } = req.query;
  if (!date) {
    return res.status(400).json({ msg: 'Date query parameter is required' });
  }

  const targetDate = new Date(date);
  targetDate.setUTCHours(0, 0, 0, 0);

  try {
    const menu = await Menu.findOne({ date: targetDate });
    if (!menu) {
      return res.status(404).json({ msg: 'Menu not set for this date' });
    }
    res.json(menu);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

module.exports = {
  setMenu,
  getMenuByDate,
};
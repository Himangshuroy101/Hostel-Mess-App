const mongoose = require('mongoose');

const MealOffSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  mealType: {
    type: String,
    enum: ['lunch', 'dinner'],
    required: true,
  },
});

// Ensure a user can only have one entry per day/mealType
MealOffSchema.index({ userId: 1, date: 1, mealType: 1 }, { unique: true });

module.exports = mongoose.model('MealOff', MealOffSchema);
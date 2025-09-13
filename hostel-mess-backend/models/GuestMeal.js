const mongoose = require('mongoose');

const GuestMealSchema = new mongoose.Schema({
  boarderId: {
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
  cost: {
    type: Number,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('GuestMeal', GuestMealSchema);
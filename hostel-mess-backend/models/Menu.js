const mongoose = require('mongoose');

const MenuSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    unique: true, // Ensures only one menu document per day
  },
  lunch: {
    type: [String], // An array of strings for lunch items
    required: true,
  },
  dinner: {
    type: [String], // An array of strings for dinner items
    required: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Links to the User who created/updated the menu
    required: true,
  },
});

module.exports = mongoose.model('Menu', MenuSchema);
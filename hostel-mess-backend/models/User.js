// const mongoose = require('mongoose');

// const UserSchema = new mongoose.Schema({
//   name: {
//     type: String,
//     required: true,
//   },
//   email: {
//     type: String,
//     required: true,
//     unique: true, // Each email must be unique in the database
//   },
//   password: {
//     type: String,
//     required: true,
//   },
//   role: {
//     type: String,
//     enum: ['Boarder', 'Manager', 'Admin'], // Role must be one of these values
//     default: 'Boarder',
//   },
//   roomNumber: {
//     type: String,
//   },
//   mealStatus: {
//     lunch: {
//       on: { type: Boolean, default: true }, // Default ON rule
//       lastUpdated: { type: Date }, // Add this line
//     },
//     dinner: {
//       on: { type: Boolean, default: true }, // Default ON rule
//       lastUpdated: { type: Date }, // Add this line
//     },
//   },
//   preferences: {
//     veg: { type: Boolean, default: false },
//   },
//   date: {
//     type: Date,
//     default: Date.now,
//   },
// });

// module.exports = mongoose.model('User', UserSchema);

const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['Boarder', 'Manager', 'Admin'],
    default: 'Boarder',
  },
  roomNumber: {
    type: String,
  },
  // NEW: Simplified meal status for the single toggle
  overallMealStatus: {
    on: { type: Boolean, default: true },
    lastUpdated: { type: Date, default: Date.now },
  },
  preferences: {
    veg: { type: Boolean, default: false },
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', UserSchema);
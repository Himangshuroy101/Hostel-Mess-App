const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors'); // Import cors

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// --- MIDDLEWARE ---
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // This is crucial! It parses incoming JSON requests.

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected...');
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

// --- ROUTES ---
app.use('/api/users', require('./routes/userRoutes')); // Use our user routes
app.use('/api/meals', require('./routes/mealRoutes'));
app.use('/api/menu', require('./routes/menuRoutes'));
app.use('/api/guestmeals', require('./routes/guestMealRoutes'));
app.use('/api/system', require('./routes/systemRoutes'));

// A basic route for testing
app.get('/', (req, res) => {
  res.send('Hostel Mess API is running!');
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is up and running on http://localhost:${PORT}`);
  });
});
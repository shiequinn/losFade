// Load environment variables from specified path
import dotenv from 'dotenv';

dotenv.config({ path: 'C:/Users/shieq/OneDrive/Desktop/BarberShop_marlon/.env' });

// Log to verify
console.log('MongoDB URI:', process.env.MONGODB_URI);

// Import necessary modules
import express from 'express';
import mongoose from 'mongoose';

const mongoURI = process.env.MONGODB_URI;

// Check if URI is defined
if (!mongoURI) {
  console.error('MongoDB URI is not defined. Check your .env file.');
  process.exit(1);
}

// Connect to MongoDB
mongoose.connect(mongoURI)
  .then(() => {
    console.log('Successfully connected to MongoDB!');

    // Initialize Express app
    const app = express();

    // Middleware
    app.use(express.json()); // built-in middleware for parsing JSON
    app.use(express.urlencoded({ extended: true }));

    // Define Review schema
    const reviewSchema = new mongoose.Schema({
      name: String,
      review: String,
      date: { type: Date, default: Date.now },
    });

    const Review = mongoose.model('Review', reviewSchema);

    // **Define User schema here after connection is established**
    const userSchema = new mongoose.Schema({
      name: String,
      email: String,
    });

    const User = mongoose.model('User', userSchema);

    // API Endpoints

    // Get all reviews
    app.get('/review', async (req, res) => {
      try {
        const reviews = await Review.find();
        res.json(reviews);
      } catch (error) {
        res.status(500).json({ message: 'Error fetching reviews', error });
      }
    });

    // Add a new review
    app.post('/review', async (req, res) => {
      const { name, review } = req.body; // ensure your frontend sends 'review'
      const newReview = new Review({ name, review });
      try {
        await newReview.save();
        res.status(201).json({ message: 'Review added successfully' });
      } catch (err) {
        res.status(400).json({ message: err.message });
      }
    });

    // **Add route to save a user, for example:**

    app.post('/add-user', async (req, res) => {
      const { name, email } = req.body;
      const newUser = new User({ name, email });
      try {
        await newUser.save();
        res.status(201).json({ message: 'User saved successfully' });
      } catch (err) {
        res.status(400).json({ message: err.message });
      }
    });

    // Start server
    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
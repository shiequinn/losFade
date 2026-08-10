import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';

// Load env variables
dotenv.config({ path: 'C:/Users/shieq/OneDrive/Desktop/BarberShop_marlon/.env' });
console.log('MongoDB URI:', process.env.MONGODB_URI);

const mongoURI = process.env.MONGODB_URI;
if (!mongoURI) {
  console.error('MongoDB URI is not defined. Check your .env file.');
  process.exit(1);
}

mongoose.connect(mongoURI)
  .then(() => {
    console.log('Successfully connected to MongoDB!');

    const app = express();

    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // Import models
    import Review from './models/Review.js';
    import User from './models/User.js';

    // Routes
    app.get('/review', async (req, res) => {
      try {
        const reviews = await Review.find();
        res.json(reviews);
      } catch (error) {
        res.status(500).json({ message: 'Error fetching reviews', error });
      }
    });

    app.post('/review', async (req, res) => {
      const { name, reviewText } = req.body;
      const newReview = new Review({ name, reviewText });
      try {
        await newReview.save();
        res.status(201).json(newReview);
      } catch (err) {
        res.status(400).json({ message: err.message });
      }
    });

    // Save user route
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

    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
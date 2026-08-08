const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors()); // Enable CORS for cross-origin requests
app.use(bodyParser.json()); // Parse JSON bodies


require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});


// Define Review schema
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  name: String,
  review: String,
  date: { type: Date, default: Date.now },
});

const Review = mongoose.model('Review', reviewSchema);

// API Endpoints

// Get all reviews
app.get('/review', async (req, res) => {
  try {
    const reviews = await Review.find(); // fetch all reviews
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reviews', error });
  }
});

// Add a new review
app.post('/review', async (req, res) => {
  const { name, email, reviewText, rating } = req.body;
  const newReview = new Review({ name, email, reviewText, rating });
  try {
    await newReview.save();
    res.status(201).json({ message: 'Review added successfully' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Server listening
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;

const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });

async function run() {
  try {
    await client.connect();
    console.log('Connected successfully to MongoDB Atlas');
    await client.close();
  } catch (err) {
    console.error('Connection failed:', err);
  }
}

run();
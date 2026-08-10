import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  name: String,
  reviewText: String,
  date: { type: Date, default: Date.now },
});

export default mongoose.model('Review', reviewSchema);
import mongoose from 'mongoose';

const volunteerSchema = new mongoose.Schema({
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true,
  },
  thumbnail: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  volunteersNeeded: {
    type: Number,
    required: true,
  },
  deadline: {
    type: Date,
    required: true,
  },
  organizerName: {
    type: String,
    required: true,
  },
  organizerEmail: {
    type: String,
    required: true,
  },
  volunteerName: {
    type: String,
    required: true,
  },
  volunteerEmail: {
    type: String,
    required: true,
  },
  suggestion: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['requested', 'approved', 'rejected', 'completed'],
    default: 'requested',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Volunteer', volunteerSchema);
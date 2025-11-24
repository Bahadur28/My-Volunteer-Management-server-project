import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
  thumbnail: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['healthcare', 'education', 'social service', 'animal welfare', 'environment', 'other'],
  },
  location: {
    type: String,
    required: true,
  },
  volunteersNeeded: {
    type: Number,
    required: true,
    min: 1,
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
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

postSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model('Post', postSchema);
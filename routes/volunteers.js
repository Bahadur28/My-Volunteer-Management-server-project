import express from 'express';
import Volunteer from '../models/Volunteer.js';
import Post from '../models/Post.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Create volunteer request
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { postId, suggestion } = req.body;

    // Get the post
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if volunteers are still needed
    if (post.volunteersNeeded <= 0) {
      return res.status(400).json({ message: 'No more volunteers needed for this post' });
    }

    // Check if user already applied
    const existingApplication = await Volunteer.findOne({
      postId,
      volunteerEmail: req.user.email,
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied for this post' });
    }

    // Create volunteer request
    const volunteerRequest = new Volunteer({
      postId,
      thumbnail: post.thumbnail,
      title: post.title,
      description: post.description,
      category: post.category,
      location: post.location,
      volunteersNeeded: post.volunteersNeeded,
      deadline: post.deadline,
      organizerName: post.organizerName,
      organizerEmail: post.organizerEmail,
      volunteerName: req.user.name,
      volunteerEmail: req.user.email,
      suggestion: suggestion || '',
    });

    await volunteerRequest.save();

    // Decrease volunteers needed count
    await Post.findByIdAndUpdate(
      postId,
      { $inc: { volunteersNeeded: -1 } }
    );

    res.status(201).json({ 
      message: 'Volunteer request submitted successfully', 
      request: volunteerRequest 
    });
  } catch (error) {
    console.error('Create volunteer request error:', error);
    res.status(500).json({ message: 'Error submitting volunteer request' });
  }
});

// Get user's volunteer requests
router.get('/my-requests', authenticateToken, async (req, res) => {
  try {
    const requests = await Volunteer.find({ volunteerEmail: req.user.email })
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    console.error('Get volunteer requests error:', error);
    res.status(500).json({ message: 'Error fetching volunteer requests' });
  }
});

// Cancel volunteer request
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const request = await Volunteer.findById(req.params.id);
    
    if (!request) {
      return res.status(404).json({ message: 'Volunteer request not found' });
    }

    // Check if user owns the request
    if (request.volunteerEmail !== req.user.email) {
      return res.status(403).json({ message: 'Not authorized to cancel this request' });
    }

    // Increase volunteers needed count back
    await Post.findByIdAndUpdate(
      request.postId,
      { $inc: { volunteersNeeded: 1 } }
    );

    await Volunteer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Volunteer request cancelled successfully' });
  } catch (error) {
    console.error('Cancel volunteer request error:', error);
    res.status(500).json({ message: 'Error cancelling volunteer request' });
  }
});

// Get volunteers for user's posts
router.get('/for-my-posts', authenticateToken, async (req, res) => {
  try {
    const requests = await Volunteer.find({ organizerEmail: req.user.email })
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    console.error('Get volunteers for posts error:', error);
    res.status(500).json({ message: 'Error fetching volunteer requests' });
  }
});

export default router;
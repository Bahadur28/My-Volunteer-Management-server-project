import express from 'express';
import Post from '../models/Post.js';
import Volunteer from '../models/Volunteer.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all posts with filtering and sorting
router.get('/', async (req, res) => {
  try {
    const { category, search, sort = 'deadline', limit, page = 1 } = req.query;
    const query = {};

    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }

    // Search by title
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    // Filter out expired posts
    query.deadline = { $gte: new Date() };

    const pageNum = parseInt(page);
    const limitNum = limit ? parseInt(limit) : 12;
    const skip = (pageNum - 1) * limitNum;

    // Get posts with sorting
    const sortOptions = {};
    if (sort === 'deadline') {
      sortOptions.deadline = 1; // Ascending for upcoming deadlines
    } else if (sort === 'createdAt') {
      sortOptions.createdAt = -1; // Newest first
    }

    const posts = await Post.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    const total = await Post.countDocuments(query);

    res.json({
      posts,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      total,
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ message: 'Error fetching posts' });
  }
});

// Get single post
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json(post);
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ message: 'Error fetching post' });
  }
});

// Create new post
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      thumbnail,
      title,
      description,
      category,
      location,
      volunteersNeeded,
      deadline,
    } = req.body;

    const newPost = new Post({
      thumbnail,
      title,
      description,
      category,
      location,
      volunteersNeeded: parseInt(volunteersNeeded),
      deadline: new Date(deadline),
      organizerName: req.user.name,
      organizerEmail: req.user.email,
    });

    await newPost.save();
    res.status(201).json({ message: 'Post created successfully', post: newPost });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ message: 'Error creating post' });
  }
});

// Update post
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user owns the post
    if (post.organizerEmail !== req.user.email) {
      return res.status(403).json({ message: 'Not authorized to update this post' });
    }

    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    res.json({ message: 'Post updated successfully', post: updatedPost });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ message: 'Error updating post' });
  }
});

// Delete post
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user owns the post
    if (post.organizerEmail !== req.user.email) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    // Also delete related volunteer requests
    await Volunteer.deleteMany({ postId: req.params.id });

    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ message: 'Error deleting post' });
  }
});

// Get user's posts
router.get('/user/my-posts', authenticateToken, async (req, res) => {
  try {
    const posts = await Post.find({ organizerEmail: req.user.email }).sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({ message: 'Error fetching user posts' });
  }
});

export default router;
import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Login/Register user (Firebase auth)
router.post('/login', async (req, res) => {
  try {
    const { email, name, photoURL } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Find or create user
    let user = await User.findOne({ email });
    
    if (!user) {
      user = new User({
        email,
        name: name || 'User',
        photoURL: photoURL || '',
      });
      await user.save();
    } else {
      // Update user profile if needed
      if (name && user.name !== name) {
        user.name = name;
      }
      if (photoURL && user.photoURL !== photoURL) {
        user.photoURL = photoURL;
      }
      await user.save();
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        email: user.email, 
        name: user.name,
        photoURL: user.photoURL 
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        email: user.email,
        name: user.name,
        photoURL: user.photoURL,
      },
    });
  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({ message: 'Server error during authentication' });
  }
});

export default router;
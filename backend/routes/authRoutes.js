import express from 'express';
import { register, login } from '../controllers/authController.js';
// import { protect, authorize } from '../middleware/authMiddleware.js'; // Example if you want to protect registration

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public (for now, consider protecting it, e.g., admin only)
router.post('/register', register);

// @route   POST /api/auth/login
// @desc    Authenticate user and get token
// @access  Public
router.post('/login', login);

export default router;

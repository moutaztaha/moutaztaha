import express from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js'; // All authenticated users can view

const router = express.Router();

// @route   GET /api/dashboard/stats
// @desc    Get aggregated statistics for the dashboard
// @access  Protected (all authenticated users)
router.get('/stats', protect, getDashboardStats);

export default router;

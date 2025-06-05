import express from 'express';
import multer from 'multer';
import { importItems } from '../controllers/fileImportController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Configure multer for memory storage to handle file buffer directly
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // Example: 10MB file size limit
});

// @route   POST /api/import/items
// @desc    Import items from an Excel/CSV file
// @access  Protected (admin, staff, supervisor)
router.post(
  '/items',
  protect,
  authorize(['admin', 'staff', 'supervisor']),
  upload.single('file'), // 'file' is the field name expected from the frontend
  importItems
);

export default router;

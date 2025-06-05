import express from 'express';
import {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
} from '../controllers/itemController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// CRUD operations for items

// Create a new item
// Accessible by admin, staff
router.post(
  '/',
  protect,
  authorize(['admin', 'staff', 'supervisor']), // Per discussion, supervisor might also need create/update
  createItem
);

// Get all items
// Accessible by admin, staff, supervisor, viewer
router.get(
  '/',
  protect,
  authorize(['admin', 'staff', 'supervisor', 'viewer']),
  getItems
);

// Get a single item by ID
// Accessible by admin, staff, supervisor, viewer
router.get(
  '/:id',
  protect,
  authorize(['admin', 'staff', 'supervisor', 'viewer']),
  getItemById
);

// Update an item by ID
// Accessible by admin, staff
router.put(
  '/:id',
  protect,
  authorize(['admin', 'staff', 'supervisor']), // Per discussion, supervisor might also need create/update
  updateItem
);

// Delete an item by ID
// Accessible by admin only
router.delete(
  '/:id',
  protect,
  authorize(['admin']),
  deleteItem
);

export default router;

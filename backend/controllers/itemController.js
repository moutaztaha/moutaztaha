import ItemModel from '../models/ItemModel.js';

// Controller to create a new item
export const createItem = async (req, res) => {
  const { name, sku, quantity, min_stock, max_stock } = req.body;

  if (!name || !sku) {
    return res.status(400).json({ message: 'Name and SKU are required.' });
  }

  try {
    // Check if SKU already exists, as model might not explicitly check before insert sometimes
    // Or rely on DB constraint and model error handling, which is done in ItemModel.
    // const existingItem = await ItemModel.findBySku(sku);
    // if (existingItem) {
    //   return res.status(400).json({ message: 'SKU already exists.' });
    // }

    const itemId = await ItemModel.create({ name, sku, quantity, min_stock, max_stock });
    res.status(201).json({ message: 'Item created successfully.', itemId });
  } catch (error) {
    if (error.message.includes('SKU already exists')) {
      return res.status(400).json({ message: error.message });
    }
    console.error('Error creating item:', error);
    res.status(500).json({ message: 'Server error while creating item.' });
  }
};

// Controller to get all items
export const getItems = async (req, res) => {
  try {
    const items = await ItemModel.findAll();
    res.status(200).json(items);
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).json({ message: 'Server error while fetching items.' });
  }
};

// Controller to get a single item by ID
export const getItemById = async (req, res) => {
  const { id } = req.params;
  try {
    const item = await ItemModel.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }
    res.status(200).json(item);
  } catch (error) {
    console.error(`Error fetching item with ID ${id}:`, error);
    res.status(500).json({ message: 'Server error while fetching item.' });
  }
};

// Controller to update an item by ID
export const updateItem = async (req, res) => {
  const { id } = req.params;
  const { name, sku, quantity, min_stock, max_stock } = req.body;

  // Basic validation: ensure at least one field is being updated if needed, or let model handle it.
  // Here, we assume any part of the body can be an update.
  if (Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: 'No update data provided.' });
  }

  try {
    const numAffectedRows = await ItemModel.update(id, { name, sku, quantity, min_stock, max_stock });
    if (numAffectedRows === 0) {
      // This could mean item not found, or no actual change in data if values are same.
      // Check if item exists first for a clearer message.
      const itemExists = await ItemModel.findById(id);
      if (!itemExists) {
        return res.status(404).json({ message: 'Item not found, cannot update.' });
      }
      return res.status(200).json({ message: 'Item update attempted, but no changes were made or item not found.' });
    }
    const updatedItem = await ItemModel.findById(id); // Fetch the updated item to return
    res.status(200).json({ message: 'Item updated successfully.', item: updatedItem });
  } catch (error) {
    if (error.message.includes('SKU already exists')) {
      return res.status(400).json({ message: error.message });
    }
    console.error(`Error updating item with ID ${id}:`, error);
    res.status(500).json({ message: 'Server error while updating item.' });
  }
};

// Controller to delete an item by ID
export const deleteItem = async (req, res) => {
  const { id } = req.params;
  try {
    const numAffectedRows = await ItemModel.deleteById(id);
    if (numAffectedRows === 0) {
      return res.status(404).json({ message: 'Item not found, cannot delete.' });
    }
    res.status(200).json({ message: 'Item deleted successfully.' }); // Or 204 No Content
  } catch (error) {
    console.error(`Error deleting item with ID ${id}:`, error);
    res.status(500).json({ message: 'Server error while deleting item.' });
  }
};

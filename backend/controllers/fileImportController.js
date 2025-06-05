import xlsx from 'xlsx';
import ItemModel from '../models/ItemModel.js';

export const importItems = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded.' });
  }

  const results = {
    added: 0,
    updated: 0,
    errors: [],
  };

  try {
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const jsonData = xlsx.utils.sheet_to_json(worksheet);

    if (jsonData.length === 0) {
      return res.status(400).json({ message: 'Uploaded file is empty or data could not be read.' });
    }

    for (const row of jsonData) {
      const name = row['Name'] || row['name'];
      const sku = row['SKU'] || row['sku'];
      // Optional fields, provide defaults if not present or invalid
      const quantity = parseInt(row['Quantity'] || row['quantity'], 10);
      const min_stock = parseInt(row['Min Stock'] || row['min_stock'] || row['minStock'], 10);
      const max_stock = parseInt(row['Max Stock'] || row['max_stock'] || row['maxStock'], 10);

      if (!name || !sku) {
        results.errors.push({ sku: sku || 'N/A', message: 'Missing required fields: Name or SKU.' });
        continue;
      }

      const itemData = {
        name,
        sku,
        quantity: isNaN(quantity) ? 0 : quantity,
        min_stock: isNaN(min_stock) ? 0 : min_stock,
        max_stock: isNaN(max_stock) ? 0 : max_stock,
      };

      // Validate that min_stock is not greater than max_stock if both are provided and > 0
      if (itemData.max_stock > 0 && itemData.min_stock > itemData.max_stock) {
          results.errors.push({ sku: sku, message: `Min Stock (${itemData.min_stock}) cannot be greater than Max Stock (${itemData.max_stock}).` });
          continue;
      }


      try {
        const existingItem = await ItemModel.findBySku(sku);
        if (existingItem) {
          await ItemModel.update(existingItem.id, itemData);
          results.updated++;
        } else {
          await ItemModel.create(itemData);
          results.added++;
        }
      } catch (dbError) {
        results.errors.push({ sku, message: dbError.message || 'Database operation failed.' });
      }
    }

    res.status(200).json({
      message: 'File processed successfully.',
      ...results,
    });

  } catch (error) {
    console.error('Error processing file import:', error);
    results.errors.push({ sku: 'General', message: `File processing failed: ${error.message}` });
    // Ensure a response is sent even if a general error occurs early
    if (!res.headersSent) {
        res.status(500).json({
            message: 'Failed to process file.',
            ...results // Send any partial results or errors collected
        });
    }
  }
};

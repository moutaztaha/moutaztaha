import { db } from '../database/databaseSetup.js';

class ItemModel {
  /**
   * Creates a new item.
   * @param {object} itemData - Data for the new item (name, sku, quantity, min_stock, max_stock).
   * @returns {Promise<number>} The ID of the newly created item.
   */
  static async create({ name, sku, quantity = 0, min_stock = 0, max_stock = 0 }) {
    return new Promise((resolve, reject) => {
      const sql = `
        INSERT INTO items (name, sku, quantity, min_stock, max_stock)
        VALUES (?, ?, ?, ?, ?)
      `;
      db.run(sql, [name, sku, quantity, min_stock, max_stock], function (err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed: items.sku')) {
            return reject(new Error('SKU already exists.'));
          }
          return reject(err);
        }
        resolve(this.lastID);
      });
    });
  }

  /**
   * Fetches an item by its ID.
   * @param {number} id - The ID of the item.
   * @returns {Promise<object|null>} The item object or null if not found.
   */
  static async findById(id) {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM items WHERE id = ?';
      db.get(sql, [id], (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  }

  /**
   * Fetches an item by its SKU.
   * @param {string} sku - The SKU of the item.
   * @returns {Promise<object|null>} The item object or null if not found.
   */
  static async findBySku(sku) {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM items WHERE sku = ?';
      db.get(sql, [sku], (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  }

  /**
   * Fetches all items.
   * (Consider adding pagination for large datasets in a real application)
   * @returns {Promise<Array<object>>} A list of all items.
   */
  static async findAll() {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM items ORDER BY created_at DESC';
      db.all(sql, [], (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      });
    });
  }

  /**
   * Updates an item by its ID.
   * @param {number} id - The ID of the item to update.
   * @param {object} itemData - Data to update (name, sku, quantity, min_stock, max_stock).
   * @returns {Promise<number>} The number of rows updated (should be 1 if successful).
   */
  static async update(id, { name, sku, quantity, min_stock, max_stock }) {
    // Construct parts of the SET clause only for fields that are provided
    const fields = [];
    const params = [];

    if (name !== undefined) { fields.push('name = ?'); params.push(name); }
    if (sku !== undefined) { fields.push('sku = ?'); params.push(sku); }
    if (quantity !== undefined) { fields.push('quantity = ?'); params.push(quantity); }
    if (min_stock !== undefined) { fields.push('min_stock = ?'); params.push(min_stock); }
    if (max_stock !== undefined) { fields.push('max_stock = ?'); params.push(max_stock); }

    if (fields.length === 0) {
      return Promise.resolve(0); // No fields to update
    }

    // Add updated_at manually here if not using a trigger, or rely on trigger
    // fields.push('updated_at = CURRENT_TIMESTAMP');

    params.push(id); // For the WHERE clause

    return new Promise((resolve, reject) => {
      const sql = `UPDATE items SET ${fields.join(', ')} WHERE id = ?`;
      db.run(sql, params, function (err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed: items.sku')) {
            return reject(new Error('SKU already exists.'));
          }
          return reject(err);
        }
        resolve(this.changes);
      });
    });
  }

  /**
   * Deletes an item by its ID.
   * @param {number} id - The ID of the item to delete.
   * @returns {Promise<number>} The number of rows deleted (should be 1 if successful).
   */
  static async deleteById(id) {
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM items WHERE id = ?';
      db.run(sql, [id], function (err) {
        if (err) return reject(err);
        resolve(this.changes);
      });
    });
  }
}

export default ItemModel;

import React, { useState, useEffect } from 'react';
import apiClient from '../services/api';

const ItemForm = ({ itemToEdit, onSuccess, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    quantity: '', // Keep as string for input, convert on submit
    min_stock: '',
    max_stock: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (itemToEdit) {
      setFormData({
        name: itemToEdit.name || '',
        sku: itemToEdit.sku || '',
        quantity: itemToEdit.quantity !== undefined ? String(itemToEdit.quantity) : '',
        min_stock: itemToEdit.min_stock !== undefined ? String(itemToEdit.min_stock) : '',
        max_stock: itemToEdit.max_stock !== undefined ? String(itemToEdit.max_stock) : '',
      });
    } else {
      // Reset for new item form
      setFormData({ name: '', sku: '', quantity: '0', min_stock: '0', max_stock: '0' });
    }
  }, [itemToEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const payload = {
      ...formData,
      quantity: parseInt(formData.quantity, 10) || 0,
      min_stock: parseInt(formData.min_stock, 10) || 0,
      max_stock: parseInt(formData.max_stock, 10) || 0,
    };

    if (!payload.name || !payload.sku) {
      setError("Name and SKU are required.");
      setIsLoading(false);
      return;
    }

    // Validate that min_stock is not greater than max_stock if both are provided and > 0
    if (payload.max_stock > 0 && payload.min_stock > payload.max_stock) {
        setError("Minimum stock cannot be greater than maximum stock.");
        setIsLoading(false);
        return;
    }


    try {
      if (itemToEdit && itemToEdit.id) {
        // Update existing item
        await apiClient.put(`/items/${itemToEdit.id}`, payload);
      } else {
        // Create new item
        await apiClient.post('/items', payload);
      }
      onSuccess(); // Callback to refresh parent component's data
      if (onClose) onClose(); // Close modal or form view
    } catch (err) {
      console.error('Item form submission error:', err.response || err);
      setError(err.response?.data?.message || err.message || 'Failed to save item.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Simple modal-like structure for now, can be enhanced with proper modal components
    <div style={{
        border: '1px solid #ccc',
        padding: '20px',
        marginTop: '20px',
        backgroundColor: 'white',
        position: 'fixed', /* Or absolute, depending on parent */
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 1000, /* Ensure it's on top */
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
      }}
    >
      <h3>{itemToEdit ? 'Edit Item' : 'Add New Item'}</h3>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Name:</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="sku">SKU:</label>
          <input type="text" name="sku" value={formData.sku} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="quantity">Quantity:</label>
          <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} min="0" />
        </div>
        <div>
          <label htmlFor="min_stock">Min Stock:</label>
          <input type="number" name="min_stock" value={formData.min_stock} onChange={handleChange} min="0" />
        </div>
        <div>
          <label htmlFor="max_stock">Max Stock:</label>
          <input type="number" name="max_stock" value={formData.max_stock} onChange={handleChange} min="0" />
        </div>
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : (itemToEdit ? 'Update Item' : 'Add Item')}
        </button>
        {onClose && <button type="button" onClick={onClose} disabled={isLoading} style={{ marginLeft: '10px' }}>Cancel</button>}
      </form>
    </div>
  );
};

export default ItemForm;

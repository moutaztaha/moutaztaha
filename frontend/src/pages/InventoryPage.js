import React, { useState, useEffect, useCallback } from 'react';
import apiClient from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import ItemForm from '../components/ItemForm'; // Import ItemForm

const InventoryPage = () => {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  // State for managing the ItemForm modal (to be implemented)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null for new item, item object for editing

  const fetchItems = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/items');
      setItems(response.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch items.');
      console.error('Fetch items error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Placeholder functions for CRUD operations - to be implemented fully
  const handleAddItem = () => {
    setEditingItem(null);
    setIsFormModalOpen(true);
    console.log('Add Item clicked');
  };

  const handleEditItem = (item) => {
    setEditingItem(item);
    setIsFormModalOpen(true);
    console.log('Edit Item clicked:', item);
  };

  const handleDeleteItem = async (itemId) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        setIsLoading(true); // Use isLoading for delete operation as well
        await apiClient.delete(`/items/${itemId}`);
        // Add success notification (e.g., using a toast library or simple alert)
        alert('Item deleted successfully!');
        fetchItems(); // Refresh list
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete item.');
        alert(`Error deleting item: ${err.response?.data?.message || 'Failed to delete item.'}`);
        console.error('Delete item error:', err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Determine user permissions based on role
  const canCreate = currentUser && ['admin', 'staff', 'supervisor'].includes(currentUser.role);
  const canEdit = currentUser && ['admin', 'staff', 'supervisor'].includes(currentUser.role);
  const canDelete = currentUser && ['admin'].includes(currentUser.role);
  const canImport = currentUser && ['admin', 'staff', 'supervisor'].includes(currentUser.role);

  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [importResults, setImportResults] = useState(null);

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
    setImportResults(null); // Clear previous results
  };

  const handleFileUpload = async () => {
    if (!selectedFile) {
      alert('Please select a file to upload.');
      return;
    }
    setIsUploading(true);
    setImportResults(null);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await apiClient.post('/import/items', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setImportResults(response.data);
      alert(response.data.message || 'File processed successfully!');
      fetchItems(); // Refresh item list
    } catch (err) {
      console.error('File upload error:', err.response || err);
      setImportResults({ errors: [{ message: err.response?.data?.message || 'File upload failed.' }] });
      alert(`Error uploading file: ${err.response?.data?.message || 'File upload failed.'}`);
    } finally {
      setIsUploading(false);
      setSelectedFile(null); // Reset file input, though direct reset is tricky
      // To reset file input, you might need to manage its key or use a ref to clear value
      document.getElementById('fileInput')?.form.reset();
    }
  };

  if (isLoading && !isUploading) return <p>Loading inventory...</p>; // Show general loading only if not uploading
  if (error) return <p style={{ color: 'red' }}>Error: {error}</p>;


  return (
    <div>
      <h2>Inventory Management</h2>

      {canImport && (
        <div style={{ border: '1px solid #eee', padding: '15px', marginBottom: '20px', marginTop: '10px' }}>
          <h3>Import Items from File</h3>
          <p>Upload a CSV or Excel file with headers: Name, SKU, Quantity, Min Stock, Max Stock.</p>
          <div>
            <a href="/templates/template.csv" download style={{ marginRight: '10px' }}>Download CSV Template</a>
            <a href="/templates/template.xlsx" download>Download Excel Template</a>
          </div>
          <form id="fileUploadForm"> {/* Added form for easier reset */}
            <input type="file" id="fileInput" onChange={handleFileChange} accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" style={{ margin: '10px 0' }} />
          </form>
          <button onClick={handleFileUpload} disabled={!selectedFile || isUploading}>
            {isUploading ? 'Uploading...' : 'Upload and Process File'}
          </button>
          {isUploading && <p>Processing file, please wait...</p>}
          {importResults && (
            <div style={{ marginTop: '10px', padding: '10px', border: '1px solid #ddd' }}>
              <h4>Import Results:</h4>
              <p>{importResults.message}</p>
              {importResults.added !== undefined && <p>Items Added: {importResults.added}</p>}
              {importResults.updated !== undefined && <p>Items Updated: {importResults.updated}</p>}
              {importResults.errors && importResults.errors.length > 0 && (
                <div>
                  <p>Errors ({importResults.errors.length}):</p>
                  <ul style={{ maxHeight: '100px', overflowY: 'auto', border: '1px solid red', padding: '5px' }}>
                    {importResults.errors.map((err, index) => (
                      <li key={index}>SKU: {err.sku || 'N/A'} - {err.message}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {canCreate && (
        <button onClick={handleAddItem} style={{ marginBottom: '1em', marginTop: '1em' }}>
          Add Item Manually
        </button>
      )}

      {isFormModalOpen && (
        <ItemForm
          itemToEdit={editingItem}
          onClose={() => setIsFormModalOpen(false)}
          onSuccess={() => {
            fetchItems(); // Refresh list
            setIsFormModalOpen(false); // Close modal on success
             // Add success notification
            alert(editingItem ? 'Item updated successfully!' : 'Item added successfully!');
          }}
        />
      )}

      {items.length === 0 && !isLoading && <p>No items found.</p>}

      {items.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #ddd', textAlign: 'left' }}>
              <th style={{ padding: '8px' }}>Name</th>
              <th style={{ padding: '8px' }}>SKU</th>
              <th style={{ padding: '8px' }}>Quantity</th>
              <th style={{ padding: '8px' }}>Min Stock</th>
              <th style={{ padding: '8px' }}>Max Stock</th>
              <th style={{ padding: '8px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '8px' }}>{item.name}</td>
                <td style={{ padding: '8px' }}>{item.sku}</td>
                <td style={{ padding: '8px' }}>{item.quantity}</td>
                <td style={{ padding: '8px' }}>{item.min_stock}</td>
                <td style={{ padding: '8px' }}>{item.max_stock}</td>
                <td style={{ padding: '8px' }}>
                  {canEdit && (
                    <button onClick={() => handleEditItem(item)} style={{ marginRight: '5px' }}>
                      Edit
                    </button>
                  )}
                  {canDelete && (
                    <button onClick={() => handleDeleteItem(item.id)}>
                      Delete
                    </button>
                  )}
                  {(!canEdit && !canDelete && currentUser?.role === 'viewer') && <span>View Only</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default InventoryPage;

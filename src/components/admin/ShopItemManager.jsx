import React, { useState, useEffect } from 'react';
import { shopService } from '../../Services/api';
import { useAuth } from '../../context/AuthContext';
import '../../styles/ShopItemManager.css';

// SVG Icons matching EventCard style
const Icons = {
  Coins: () => (
    <svg className="price-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9"></circle>
      <path d="M9 9h.01"></path>
      <path d="M15 9h.01"></path>
      <path d="M9 15h6"></path>
      <path d="M12 12h.01"></path>
    </svg>
  ),
  Category: () => (
    <svg className="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path>
    </svg>
  ),
  Stock: () => (
    <svg className="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>
  ),
  Edit: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
    </svg>
  ),
  Delete: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      <line x1="10" y1="11" x2="10" y2="17"></line>
      <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
  ),
  Save: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
      <polyline points="17 21 17 13 7 13 7 21"></polyline>
      <polyline points="7 3 7 8 15 8"></polyline>
    </svg>
  ),
  Cancel: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  ),
  Plus: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  )
};

export default function ShopItemManager() {
  const { token } = useAuth();
  const [shopItems, setShopItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    imageUrl: '',
    price: 0,
    stock: 0,
    active: true
  });

  useEffect(() => {
    loadShopItems();
  }, []);

  const loadShopItems = async () => {
    try {
      setLoading(true);
      const data = await shopService.getAllItems(token);
      setShopItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load shop items');
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : 
               (type === 'number' ? parseFloat(value) || 0 : value)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await shopService.updateItem(token, editingId, form);
      } else {
        await shopService.createItem(token, form);
      }

      // Reset form after successful submission
      setForm({
        name: '',
        description: '',
        imageUrl: '',
        price: 0,
        stock: 0,
        active: true
      });
      setEditingId(null);
      loadShopItems();
    } catch (err) {
      setError(err.message || `Failed to ${editingId ? 'update' : 'create'} shop item`);
    }
  };

  const handleEdit = (item) => {
    setForm({
      name: item.name,
      description: item.description,
      imageUrl: item.imageUrl || '',
      price: item.price,
      stock: item.stock,
      active: item.active
    });
    setEditingId(item.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this shop item?')) return;

    try {
      await shopService.deleteItem(token, id);
      loadShopItems();
    } catch (err) {
      setError(err.message || 'Failed to delete shop item');
    }
  };

  const handleCancelEdit = () => {
    setForm({
      name: '',
      description: '',
      imageUrl: '',
      price: 0,
      stock: 0,
      active: true
    });
    setEditingId(null);
  };

  const defaultImage = "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading shop items...</p>
      </div>
    );
  }

  return (
    <div className="shop-item-manager">
      <h3>{editingId ? 'Edit Shop Item' : 'Create New Shop Item'}</h3>

      {error && (
        <div className="error-container">
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="shop-item-form">
        <div className="form-row">
          <div className="form-group">
            <label>Item Name *</label>
            <input 
              type="text" 
              name="name" 
              value={form.name} 
              onChange={handleFormChange} 
              required 
              placeholder="Enter item name"
            />
          </div>

          <div className="form-group">
            <label>Price (coins) *</label>
            <input 
              type="number"
              name="price"
              value={form.price}
              onChange={handleFormChange}
              min="0"
              step="1"
              required
              placeholder="Enter price"
            />
          </div>
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleFormChange}
            rows="3"
            placeholder="Enter item description"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Image URL</label>
            <input 
              type="text" 
              name="imageUrl"
              value={form.imageUrl} 
              onChange={handleFormChange} 
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div className="form-group">
            <label>Stock Quantity *</label>
            <input 
              type="number"
              name="stock"
              value={form.stock}
              onChange={handleFormChange}
              min="0"
              step="1"
              required
              placeholder="Enter stock quantity"
            />
          </div>
        </div>

        <div className="checkbox-group">
          <input 
            type="checkbox"
            name="active"
            id="active"
            checked={form.active}
            onChange={handleFormChange}
          />
          <label htmlFor="active">Item is active and available for purchase</label>
        </div>

        <div className="form-actions">
          <button type="submit" className="button primary">
            {editingId ? (
              <>
                <Icons.Save /> Update Item
              </>
            ) : (
              <>
                <Icons.Plus /> Create Item
              </>
            )}
          </button>

          {editingId && (
            <button 
              type="button" 
              className="button secondary" 
              onClick={handleCancelEdit}
            >
              <Icons.Cancel /> Cancel
            </button>
          )}
        </div>
      </form>

      <h3>Shop Inventory ({shopItems.length} items)</h3>

      {shopItems.length === 0 ? (
        <div className="no-items">
          <h3>No shop items found</h3>
          <p>Create your first shop item using the form above.</p>
        </div>
      ) : (
        <div className="shop-inventory-grid">
          {shopItems.map(item => (
            <div key={item.id} className="shop-item-card-admin">
              <div className="shop-item-image-container">
                {item.imageUrl ? (
                  <img
                    src={`${import.meta.env.VITE_API_BASE_URL || ''}${item.imageUrl}`}
                    alt={item.name}
                    className="shop-item-image"
                    onError={(e) => {
                      e.target.src = defaultImage;
                    }}
                  />
                ) : (
                  <div className="shop-item-image-fallback">
                    <Icons.Coins />
                  </div>
                )}
              </div>

              <div className="shop-item-content">
                <div className="shop-item-header">
                  <h4 className="shop-item-title">{item.name}</h4>
                  <div className="shop-item-price">
                    <Icons.Coins />
                    {item.price}
                  </div>
                </div>

                <div className="shop-item-description">
                  {item.description || "No description provided"}
                </div>

                <div className="shop-item-meta">
                  <div className="meta-item">
                    <span className="meta-label">Stock:</span>
                    <span>{item.stock}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Status:</span>
                    <span className={`status-badge ${item.active ? 'active' : 'inactive'}`}>
                      {item.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                <div className="item-actions">
                  <button 
                    className="button secondary small"
                    onClick={() => handleEdit(item)}
                  >
                    <Icons.Edit /> Edit
                  </button>

                  <button 
                    className="button danger small"
                    onClick={() => handleDelete(item.id)}
                  >
                    <Icons.Delete /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
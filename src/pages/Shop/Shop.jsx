import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { trackingService } from '../../Services/tracking';
import { shopService } from '../../Services/api';
import './Shop.css';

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
  Check: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  ),
  X: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  ),
  ArrowLeft: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="19" y1="12" x2="5" y2="12"></line>
      <polyline points="12 19 5 12 12 5"></polyline>
    </svg>
  )
};

// Shop Item Card Component - FIXED TRACKING
const ShopItemCard = ({ item, onSelect }) => {
  const { user } = useAuth();
  const defaultImage = "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";

  const handleClick = () => {
    // DEBUG: Log the item to see what we're working with
    console.log('🛒 Item clicked:', item);
    console.log('🛒 Item name:', item.name);
    
    // Track the shop item click - FIXED: Use trackEvent directly to ensure properties
    if (user) {
      // Use trackEvent instead of trackShopItemClick to have full control
      trackingService.trackEvent('shop_item_clicked', {
        item_id: item.id,
        item_name: item.name,  // This will definitely be included
        item_price: item.price,
        item_category: item.category || 'uncategorized',
        in_stock: item.stock > 0,
        user_id: user.userId,
        source: 'shop_item_card',
        page_location: window.location.pathname,
        timestamp: new Date().toISOString(),
      });
    } else {
      trackingService.trackEvent('shop_item_clicked_anonymous', {
        item_id: item.id,
        item_name: item.name,
        item_price: item.price,
        item_category: item.category || 'uncategorized',
        in_stock: item.stock > 0,
        timestamp: new Date().toISOString(),
      });
    }
    
    // Call the original onSelect
    if (onSelect) {
      onSelect(item);
    }
  };

  return (
    <div className="shop-item-card" onClick={handleClick}>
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
          <h3 className="shop-item-title">{item.name}</h3>
          <div className="shop-item-price">
            <Icons.Coins />
            {item.price}
          </div>
        </div>

        <div className="shop-item-description">
          {item.description || "No description provided"}
        </div>
      </div>
    </div>
  );
};

// Shop Item Detail Component - FIXED TRACKING
const ShopItemDetail = ({ item, userCoins, onBack, onPurchaseSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('success');
  const [modalMessage, setModalMessage] = useState('');
  const { token, user } = useAuth();

  const defaultImage = "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";
  
  const canPurchase = userCoins >= item.price;

  // Track item detail view - FIXED
  useEffect(() => {
    if (item && user) {
      console.log('👁️ Item detail viewed:', item.name);
      trackingService.trackEvent('shop_item_detail_viewed', {
        item_id: item.id,
        item_name: item.name,
        item_price: item.price,
        item_category: item.category || 'uncategorized',
        user_id: user.userId,
        timestamp: new Date().toISOString(),
      });
    }
  }, [item, user]);

  const handlePurchase = async () => {
    try {
      setLoading(true);
      setError('');

      // Purchase the item with quantity 1
      const result = await shopService.buyItem(item.id, 1, token);
      
      // Track successful purchase - FIXED
      console.log('✅ Item purchased:', item.name);
      trackingService.trackEvent('shop_item_purchased', {
        item_id: item.id,
        item_name: item.name,
        quantity: 1,
        total_cost: item.price,
        user_id: user?.userId,
        timestamp: new Date().toISOString(),
      });
      
      // Show success modal
      setModalType('success');
      setModalMessage(`Successfully purchased ${item.name}!`);
      setShowModal(true);
      
      // Update parent component
      if (onPurchaseSuccess && result.newBalance !== undefined) {
        onPurchaseSuccess(result.newBalance);
      }
    } catch (err) {
      // Track failed purchase - FIXED
      console.log('❌ Purchase failed:', item.name, err.message);
      trackingService.trackEvent('shop_item_purchase_failed', {
        item_id: item.id,
        item_name: item.name,
        quantity: 1,
        total_cost: item.price,
        user_id: user?.userId,
        error: err.message,
        timestamp: new Date().toISOString(),
      });
      
      setModalType('error');
      setModalMessage(err.message || 'Failed to purchase item');
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    if (modalType === 'success') {
      onBack();
    }
  };

  return (
    <>
      <button className="back-button" onClick={onBack}>
        <Icons.ArrowLeft /> Back to Shop
      </button>

      <div className="shop-item-detail">
        <div className="detail-header">
          <div className="detail-image-container">
            {item.imageUrl ? (
              <img
                src={`${import.meta.env.VITE_API_BASE_URL || ''}${item.imageUrl}`}
                alt={item.name}
                className="detail-image"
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
          
          <div className="detail-title-section">
            <h1 className="detail-title">{item.name}</h1>
            <div className="detail-price">
              <Icons.Coins />
              {item.price} coins
            </div>
          </div>
        </div>

        <div className="detail-body">
          <div className="detail-section">
            <h3>Description</h3>
            <div className="detail-description">
              {item.description || "No description provided."}
            </div>
          </div>

          <div className="purchase-section">
            <div className="purchase-header">
              <div className="available-coins">
                Your coins: <span className="coins-amount">{userCoins}</span>
                {!canPurchase && (
                  <span className="coins-warning"> (Insufficient funds)</span>
                )}
              </div>
            </div>

            <div className="purchase-info">
              <div className="purchase-row">
                <span className="row-label">Item Price</span>
                <span className="row-value">{item.price} coins</span>
              </div>
              <div className="purchase-row">
                <span className="row-label">Quantity</span>
                <span className="row-value">1</span>
              </div>
            </div>

            <button
              className={`purchase-button ${!canPurchase ? 'insufficient-funds' : ''}`}
              onClick={handlePurchase}
              disabled={!canPurchase || loading}
            >
              {loading ? 'Processing...' : canPurchase ? 'Purchase Item' : 'Insufficient Funds'}
            </button>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modalType === 'success' ? 'Purchase Successful!' : 'Purchase Failed'}</h2>
              <button className="modal-close" onClick={closeModal}>
                <Icons.X />
              </button>
            </div>
            <div className="modal-body">
              <div className={modalType === 'success' ? 'success-icon' : 'error-icon'}>
                {modalType === 'success' ? '✓' : '✗'}
              </div>
              <h3>{modalMessage}</h3>
              {modalType === 'success' ? (
                <p>Your new item has been added to your inventory.</p>
              ) : (
                <p>Please try again or contact support if the problem persists.</p>
              )}
            </div>
            <div className="modal-footer">
              <button className="button primary" onClick={closeModal}>
                {modalType === 'success' ? 'Continue Shopping' : 'Try Again'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Main Shop Component
export default function Shop() {
  const { token, user } = useAuth();
  const [shopItems, setShopItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [userCoins, setUserCoins] = useState(0);

  useEffect(() => {
    if (token) {
      loadShopItems();
      setUserCoins(user?.coinBalance || 0);
    }
  }, [token, user]);

  const loadShopItems = async () => {
    try {
      setLoading(true);
      const items = await shopService.getAllItems(token);
      setShopItems(Array.isArray(items) ? items : []);
    } catch (err) {
      setError(err.message || 'Failed to load shop items');
    } finally {
      setLoading(false);
    }
  };

  const handleItemSelect = (item) => {
    setSelectedItem(item);
  };

  const handleBackToList = () => {
    setSelectedItem(null);
  };

  const handlePurchaseSuccess = (newBalance) => {
    setUserCoins(newBalance);
    loadShopItems(); // Refresh items
  };

  if (loading) return (
    <div className="shop-loading">
      <div className="loading-spinner"></div>
      <p>Loading shop items...</p>
    </div>
  );
  
  if (error) return (
    <div className="shop-error">
      <h3>Error Loading Shop</h3>
      <p>{error}</p>
    </div>
  );

  return (
    <div className="shop-page">
      <div className="shop-header">
        <h1>University Shop</h1>
        <div className="user-coins-display">
          <Icons.Coins className="coins-icon" />
          <span className="coins-label">Your Coins:</span>
          <span className="coins-amount">{userCoins}</span>
        </div>
      </div>

      {selectedItem ? (
        <ShopItemDetail 
          item={selectedItem} 
          userCoins={userCoins}
          onBack={handleBackToList}
          onPurchaseSuccess={handlePurchaseSuccess}
        />
      ) : (
        <div className="shop-items-grid">
          {shopItems.length > 0 ? (
            shopItems.map(item => (
              <ShopItemCard 
                key={item.id} 
                item={item} 
                onSelect={handleItemSelect} 
              />
            ))
          ) : (
            <div className="no-items">
              <h3>No items available</h3>
              <p>Check back later for new items!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
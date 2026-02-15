import React, { useState, useEffect } from 'react'; // Add useEffect
import { useAuth } from '../../context/AuthContext';
import { shopService } from '../../Services/api';
import { trackingService } from '../../Services/tracking';
import './ShopItemDetail.css';

export default function ShopItemDetail({ item, userCoins, onBack, onPurchaseSuccess }) {
  const { token, updateUserCoinBalance, user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ADD THIS useEffect to track when user views item details
  useEffect(() => {
    if (item && user) {
      console.log('Tracking item detail view:', item.name); // For debugging
      trackingService.trackEvent('shop_item_detail_viewed', {
        item_id: item.id,
        item_name: item.name,
        item_price: item.price,
        item_category: item.category,
        user_id: user.userId,
        timestamp: new Date().toISOString(),
      });
    }
  }, [item, user]);

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value) || 1;
    if (value >= 1 && value <= item.stock) {
      setQuantity(value);
    }
  };

  const handlePurchase = async () => {
    if (quantity > item.stock) {
      setError('Cannot purchase more items than available in stock');
      return;
    }

    const totalCost = item.price * quantity;
    if (totalCost > userCoins) {
      setError('You do not have enough coins for this purchase');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const buyData = {
        itemId: item.id,
        quantity: quantity
      };

      const result = await shopService.buyItem(token, buyData);
      
      // ADD THIS purchase tracking
      console.log('Tracking successful purchase:', item.name);
      trackingService.trackEvent('shop_item_purchased', {
        item_id: item.id,
        item_name: item.name,
        quantity: quantity,
        total_cost: totalCost,
        user_id: user.userId,
        timestamp: new Date().toISOString(),
      });
      
      setSuccess(`Successfully purchased ${quantity} ${item.name}(s)!`);
      
      const newBalance = userCoins - totalCost;
      updateUserCoinBalance(newBalance);
      
      if (onPurchaseSuccess) {
        onPurchaseSuccess(newBalance);
      }
      
      setQuantity(1);
    } catch (err) {
      setError(err.message || 'Failed to complete purchase');
      
      // ADD THIS failed purchase tracking
      console.log('Tracking failed purchase:', item.name);
      trackingService.trackEvent('shop_item_purchase_failed', {
        item_id: item.id,
        item_name: item.name,
        quantity: quantity,
        total_cost: totalCost,
        user_id: user.userId,
        error: err.message,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  const totalCost = item.price * quantity;

  return (
    <div className="shop-item-detail">
      <button className="back-button" onClick={onBack}>
        ← Back to Shop
      </button>

      <div className="item-detail-content">
        <div className="item-image-section">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.name} />
          ) : (
            <div className="placeholder-image">No Image Available</div>
          )}
        </div>

        <div className="item-info-section">
          <h1 className="item-name">{item.name}</h1>
          <p className="item-description">{item.description}</p>

          <div className="item-details-grid">
            <div className="detail-row">
              <span className="detail-label">Price:</span>
              <span className="detail-value">{item.price} coins</span>
            </div>
            
            <div className="detail-row">
              <span className="detail-label">Stock:</span>
              <span className={`detail-value ${item.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                {item.stock > 0 ? `${item.stock} items available` : 'Out of stock'}
              </span>
            </div>
            
            <div className="detail-row">
              <span className="detail-label">Your Coins:</span>
              <span className="detail-value">{userCoins} coins</span>
            </div>
            
            <div className="detail-row">
              <span className="detail-label">Total Cost:</span>
              <span className="detail-value total-cost">{totalCost} coins</span>
            </div>
          </div>

          {item.stock > 0 ? (
            <div className="purchase-section">
              <div className="quantity-control">
                <label htmlFor="quantity">Quantity:</label>
                <input
                  type="number"
                  id="quantity"
                  min="1"
                  max={item.stock}
                  value={quantity}
                  onChange={handleQuantityChange}
                  disabled={loading}
                />
                <span className="stock-info">Max: {item.stock}</span>
              </div>

              <button 
                className="purchase-button" 
                onClick={handlePurchase} 
                disabled={loading || totalCost > userCoins}
              >
                {loading ? 'Processing...' : `Buy Now (${totalCost} coins)`}
              </button>

              {error && <div className="error-message">{error}</div>}
              {success && <div className="success-message">{success}</div>}
            </div>
          ) : (
            <div className="out-of-stock-message">
              This item is currently out of stock. Please check back later.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { trackingService } from '../../Services/tracking'; // ADD THIS IMPORT
import './ShopItemCard.css';

export default function ShopItemCard({ item, onSelect }) {
  const { user } = useAuth(); // ADD THIS

  const handleClick = () => {
    // ADD THIS TRACKING CODE
    console.log('Tracking shop item click:', item.name); // For debugging
    
    if (user) {
      trackingService.trackShopItemClick(item, user.userId, {
        source: 'shop_item_card',
        page_location: window.location.pathname,
      });
    } else {
      trackingService.trackEvent('shop_item_clicked_anonymous', {
        item_id: item.id,
        item_name: item.name,
        item_price: item.price,
        item_category: item.category,
        in_stock: item.stock > 0,
        timestamp: new Date().toISOString(),
      });
    }
    
    // Call the original onSelect handler
    if (onSelect) {
      onSelect(item);
    }
  };

  return (
    <div className="shop-item-card" onClick={handleClick}>
      <div className="item-image">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} />
        ) : (
          <div className="placeholder-image">No Image</div>
        )}
      </div>
      <div className="item-details">
        <h3 className="item-name">{item.name}</h3>
        <p className="item-description">{item.description}</p>
        <div className="item-footer">
          <span className="item-price">{item.price} coins</span>
          <span className={`item-stock ${item.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
            {item.stock > 0 ? `${item.stock} left` : 'Out of stock'}
          </span>
        </div>
      </div>
    </div>
  );
}
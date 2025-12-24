import React from 'react';
import './ShopItemCard.css';

export default function ShopItemCard({ item, onSelect }) {
  const handleClick = () => {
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
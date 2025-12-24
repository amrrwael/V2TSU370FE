// src/hooks/useNotificationCount.js
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export function useNotificationCount() {
  const { token } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      if (!token) {
        setUnreadCount(0);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Notification/unread-count`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) throw new Error('Failed to fetch unread count');
        
        const result = await response.json();
        setUnreadCount(result.count || 0);
      } catch (err) {
        console.error('Failed to fetch unread count:', err);
        setUnreadCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchUnreadCount();
    
    // Refresh count every minute
    const interval = setInterval(fetchUnreadCount, 60000);
    
    return () => clearInterval(interval);
  }, [token]);

  return { unreadCount, loading };
}
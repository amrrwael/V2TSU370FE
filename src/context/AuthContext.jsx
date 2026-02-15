// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../Services/api';
import { trackingService } from '../Services/tracking'; // Add this import

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('jwtToken') || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize PostHog
  useEffect(() => {
    trackingService.init();
  }, []);

  useEffect(() => {
    initializeAuth();
  }, [token]);

  const initializeAuth = async () => {
    if (token) {
      localStorage.setItem('jwtToken', token);
      try {
        // Use extended profile to get coin balance
        const userProfile = await authService.getExtendedProfile(token);
        const userData = {
          userId: userProfile.id,      // ← VERY IMPORTANT
          fullName: userProfile.fullName,
          email: userProfile.email,
          role: userProfile.role,
          coinBalance: userProfile.coinBalance || 0,  // Add coin balance
          roles: userProfile.roles || []  // Add roles array
        };
        
        setUser(userData);
        
        // Identify user in PostHog after successful profile fetch
        trackingService.identify(userProfile.id, {
          email: userProfile.email,
          name: userProfile.fullName,
          role: userProfile.role,
          roles: userProfile.roles || [],
          coinBalance: userProfile.coinBalance || 0,
        });
        
      } catch (error) {
        console.error('Failed to fetch profile:', error);
        handleLogout();
      }
    } else {
      localStorage.removeItem('jwtToken');
      setUser(null);
    }
    setLoading(false);
  };

  const login = async (email, password) => {
    const response = await authService.login(email, password);
    const authToken = response?.Token || response?.token;
    
    if (authToken) {
      setToken(authToken);
      
      // Track login event
      trackingService.trackEvent('user_login', {
        email: email,
        timestamp: new Date().toISOString(),
      });
    }
    return response;
  };

  const register = async (userData) => {
    // Track registration attempt
    trackingService.trackEvent('user_registration_attempt', {
      email: userData.email,
      timestamp: new Date().toISOString(),
    });
    
    return authService.register(userData);
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
  };

  const logout = async () => {
    if (token) {
      try {
        await authService.logout(token);
        
        // Track logout
        if (user) {
          trackingService.trackEvent('user_logout', {
            user_id: user.userId,
            email: user.email,
            timestamp: new Date().toISOString(),
          });
        }
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
    
    // Reset PostHog identification
    trackingService.reset();
    handleLogout();
  };

  // Function to update user's coin balance
  const updateUserCoinBalance = (newBalance) => {
    setUser(prevUser => ({
      ...prevUser,
      coinBalance: newBalance
    }));
    
    // Update PostHog user properties
    if (user) {
      trackingService.identify(user.userId, {
        ...user,
        coinBalance: newBalance,
      });
    }
  };

  // Function to check if user has a specific role
  const hasRole = (role) => {
    if (!user || !user.roles) return false;
    return user.roles.includes(role);
  };

  // Function to check if user has any of the specified roles
  const hasAnyRole = (roles) => {
    if (!user || !user.roles || !Array.isArray(roles)) return false;
    return roles.some(role => user.roles.includes(role));
  };

  const value = useMemo(() => ({
    token,
    user,
    login,
    register,
    logout,
    loading,
    updateUserCoinBalance,  // Expose the function
    hasRole,  // Expose role checking functions
    hasAnyRole
  }), [token, user, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
// src/components/layout/Layout.jsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotificationCount } from '../../hooks/useNotificationCount';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ThemeToggle } from '../common/ThemeToggle';
import { FaCamera, FaUser, FaRegBell } from 'react-icons/fa';
import CheckInButton from '../common/CheckInButton';
import { hasAnyRole } from '../../utils/roleUtils';
import logo from '../../assets/lgoo.png';

export default function Layout({ children }) {
  const { token, user, loading, logout } = useAuth();
  const { unreadCount, loading: loadingCount } = useNotificationCount();
  const location = useLocation();

  const isActiveLink = (path) => location.pathname === path ? 'active' : '';

  if (loading) {
    return <LoadingSpinner size="large" text="Initializing..." />;
  }

  return (
    <div className="container">
      <header className="header">
        <nav className="nav">
            <Link to="/" className="brand">
              <img src={logo} alt="TSU360 Logo" className="brand-logo" />
                <span className="brand-text">TSU360</span>
            </Link>
          <div className="spacer" />

          {token ? (
            <>
              <Link to="/events" className={`link ${isActiveLink('/events')}`}>Events</Link>
              <Link to="/posts" className={`link ${isActiveLink('/posts')}`}>Posts</Link>
              <Link to="/my-events" className={`link ${isActiveLink('/my-events')}`}>My Events</Link>
              
              {/* Admin links based on roles */}
              {hasAnyRole(user, ['SuperAdmin', 'AdminEvent', 'AdminAchievement', 'AdminShop', 'AdminUser', 'EventManager']) && (
                <Link to="/admin" className={`link ${isActiveLink('/admin')}`}>Admin</Link>
              )}
              
              <Link to="/Shop" className={`link ${isActiveLink('/Shop')}`}>Shop</Link>

              {/* Check-In Button as Camera Icon */}
              <CheckInButton to="/check-in" className="icon-button" title="Check In">
                <FaCamera size={20} />
              </CheckInButton>

              <Link to="/notifications" className="icon-button notification-button" title="Notifications">
                <FaRegBell size={20} />
                {!loadingCount && unreadCount > 0 && (
                  <span className="notification-badge">{unreadCount}</span>
                )}
                {loadingCount && (
                  <span className="notification-badge loading"></span>
                )}
              </Link>

              {/* Profile as Icon */}
              <Link to="/profile" className="icon-button" title="Profile">
                <FaUser size={20} />
              </Link>

              {/* Theme Toggle */}
              <ThemeToggle />

              <button className="button secondary" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <ThemeToggle />
              <Link to="/login" className="link">Login</Link>
              <Link to="/register" className="button primary">Register</Link>
            </>
          )}
        </nav>
      </header>

      <main className="main">{children}</main>
    </div>
  );
}
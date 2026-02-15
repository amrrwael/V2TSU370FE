// src/App.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import Layout from './components/layout/Layout';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Events from './pages/Events/Events';
import EventDetails from './pages/Events/EventDetails';
import ManageApplications from './pages/Events/ManageApplications';
import Posts from './pages/Posts/Posts';
import Profile from './pages/Profile/Profile';
import AdminDashboard from './pages/Admin/AdminDashboard';
import UserEventsDashboard from './pages/Events/UserEventsDashboard';
import MyEventsProposals from './pages/Events/MyEventsProposals';
import QRCodePage from './pages/Events/QRCodePage';
import Shop from './pages/Shop/Shop';
import ManageEventPage from './pages/Events/ManageEventPage';
import Notifications from './components/Notification/Notification';
import PWARegistration from './components/common/PWARegistration';
import SurveyFeedback from './pages/Survey/SurveyFeedback';
import { trackingService } from './Services/tracking';

export default function App() {
  // Initialize PostHog
  React.useEffect(() => {
    trackingService.init();
  }, []);
  return (
    <AuthProvider>
      <Layout>
        <PWARegistration />
          <Routes>
            <Route path="/" element={<ProtectedRoute><Posts /></ProtectedRoute>} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/events" element={<ProtectedRoute><Events /></ProtectedRoute>} />
            <Route path="/events/:eventId" element={<ProtectedRoute><EventDetails /></ProtectedRoute>} />
            <Route path="/events/:eventId/qrcode" element={<ProtectedRoute><QRCodePage /></ProtectedRoute>} />
            <Route path="/events/:eventId/applications" element={<ProtectedRoute><ManageApplications /></ProtectedRoute>} />
            <Route path="/posts" element={<ProtectedRoute><Posts /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/admin/*" element={<ProtectedRoute requireAnyRole={['SuperAdmin', 'AdminEvent', 'AdminAchievement', 'AdminShop', 'AdminUser', 'EventManager']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/my-events" element={<ProtectedRoute><MyEventsProposals /></ProtectedRoute>} />
            <Route path="/Shop" element={<ProtectedRoute><Shop /></ProtectedRoute>} />
            <Route path="*" element={<div>Not Found</div>} />
            <Route path="/events/:eventId/manage" element={<ManageEventPage />} />
            <Route path="/events/:eventId/qr-code" element={<QRCodePage />} />
            <Route path="/surveys/:surveyId" element={<ProtectedRoute><SurveyFeedback /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          </Routes>
      </Layout>
    </AuthProvider>
  );
}
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const useAuthGuard = (requireAdmin = false) => {
  const { token, user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!token) {
        navigate('/login');
        return;
      }

      if (requireAdmin && user?.role !== 'Admin') {
        navigate('/posts');
      }
    }
  }, [token, user, loading, navigate, requireAdmin]);

  return { token, user, loading };
};
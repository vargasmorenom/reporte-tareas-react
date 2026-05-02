import { useState, useEffect, useCallback } from 'react';
import { authService } from '../services/api';

function getStored() {
  return {
    accessToken: localStorage.getItem('accessToken'),
    refreshToken: localStorage.getItem('refreshToken'),
    user: JSON.parse(localStorage.getItem('user') || 'null'),
  };
}

export function useAuth() {
  const [user, setUser] = useState(getStored().user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const saveSession = (accessToken, refreshToken, userData) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const clearSession = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  // Escucha el evento de logout forzado por el interceptor
  useEffect(() => {
    window.addEventListener('auth:logout', clearSession);
    return () => window.removeEventListener('auth:logout', clearSession);
  }, [clearSession]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authService.login({ email, password });
      saveSession(data.accessToken, data.refreshToken, data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciales incorrectas');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authService.register({ name, email, password });
      saveSession(data.accessToken, data.refreshToken, data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar usuario');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try { await authService.logout(); } catch { /* ignorar */ }
    clearSession();
  };

  return {
    user,
    isAuthenticated: Boolean(user),
    loading,
    error,
    login,
    register,
    logout,
    clearError: () => setError(null),
  };
}

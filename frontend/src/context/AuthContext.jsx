import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user_info');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('access_token') || null);
  const [loading, setLoading] = useState(true);

  // Sync profile on token availability
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (token) {
        try {
          const res = await authAPI.getProfile();
          setUser(res.data);
          localStorage.setItem('user_info', JSON.stringify(res.data));
        } catch (err) {
          if (err.response?.status === 401) {
            logout();
          }
        }
      }
      setLoading(false);
    };

    fetchUserProfile();

    const handleLogoutEvent = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener('auth:logout', handleLogoutEvent);
    return () => window.removeEventListener('auth:logout', handleLogoutEvent);
  }, [token]);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { tokens, user: loggedUser } = res.data || {};
    if (!tokens?.access || !loggedUser) {
      throw new Error(
        'Login endpoint returned an invalid response instead of auth tokens. Verify VITE_API_BASE_URL points to your deployed Django backend (ending with /api).'
      );
    }
    localStorage.setItem('access_token', tokens.access);
    localStorage.setItem('refresh_token', tokens.refresh);
    localStorage.setItem('user_info', JSON.stringify(loggedUser));
    setToken(tokens.access);
    setUser(loggedUser);
    return loggedUser;
  };

  const registerFarmer = async (formData) => {
    const res = await authAPI.registerFarmer(formData);
    const { tokens, user: registeredUser } = res.data;
    if (tokens) {
      localStorage.setItem('access_token', tokens.access);
      localStorage.setItem('refresh_token', tokens.refresh);
      localStorage.setItem('user_info', JSON.stringify(registeredUser));
      setToken(tokens.access);
      setUser(registeredUser);
    }
    return res.data;
  };

  const registerOfficer = async (formData) => {
    const res = await authAPI.registerOfficer(formData);
    const { tokens, user: registeredUser } = res.data;
    if (tokens) {
      localStorage.setItem('access_token', tokens.access);
      localStorage.setItem('refresh_token', tokens.refresh);
      localStorage.setItem('user_info', JSON.stringify(registeredUser));
      setToken(tokens.access);
      setUser(registeredUser);
    }
    return res.data;
  };

  const logout = async () => {
    const refresh = localStorage.getItem('refresh_token');
    try {
      if (refresh) {
        await authAPI.logout(refresh);
      }
    } catch {
      // Ignore network errors during logout
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user_info');
      setToken(null);
      setUser(null);
    }
  };

  const refreshProfile = async () => {
    try {
      const res = await authAPI.getProfile();
      setUser(res.data);
      localStorage.setItem('user_info', JSON.stringify(res.data));
      return res.data;
    } catch (err) {
      console.error("Failed to refresh profile", err);
    }
  };

  const isFarmer = user?.role === 'FARMER';
  const isOfficer = user?.role === 'OFFICER' || user?.role === 'ADMIN' || user?.is_staff;
  const isAdmin = user?.role === 'ADMIN' || user?.is_superuser;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        registerFarmer,
        registerOfficer,
        logout,
        refreshProfile,
        isFarmer,
        isOfficer,
        isAdmin,
        isAuthenticated: !!token && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

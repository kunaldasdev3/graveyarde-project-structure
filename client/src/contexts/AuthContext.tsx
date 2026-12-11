import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../api/http';

export interface User {
  uid: string;
  email: string;
  username: string;
  fullName: string;
  bio: string;
  statusText?: string;
  avatarUrl?: string;
  skills: string[];
  role: 'user' | 'admin';
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  updateUser: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: () => {},
  updateUser: () => {},
  logout: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Restore cached user immediately on page load so there is zero login flash or unwanted logout
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('graveyarde_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState<boolean>(() => !localStorage.getItem('graveyarde_user'));

  useEffect(() => {
    const token = localStorage.getItem('graveyarde_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    apiRequest<{ user: User }>('/auth/me')
      .then((res) => {
        setUser(res.user);
        localStorage.setItem('graveyarde_user', JSON.stringify(res.user));
      })
      .catch((err: any) => {
        // Only clear session if backend explicitly confirms user logged out (401/404)
        if (err.message?.includes('logged out') || err.message?.includes('User not found')) {
          localStorage.removeItem('graveyarde_token');
          localStorage.removeItem('graveyarde_user');
          setUser(null);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const login = (token: string, userData: User) => {
    localStorage.setItem('graveyarde_token', token);
    localStorage.setItem('graveyarde_user', JSON.stringify(userData));
    setUser(userData);
  };

  const updateUser = (userData: User) => {
    localStorage.setItem('graveyarde_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('graveyarde_token');
    localStorage.removeItem('graveyarde_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
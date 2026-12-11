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
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('graveyarde_token');
    if (!token) {
      setLoading(false);
      return;
    }

    apiRequest<{ user: User }>('/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => localStorage.removeItem('graveyarde_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = (token: string, userData: User) => {
    localStorage.setItem('graveyarde_token', token);
    setUser(userData);
  };

  const updateUser = (userData: User) => {
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('graveyarde_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
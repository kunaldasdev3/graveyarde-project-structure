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

export interface StoredAccount {
  token: string;
  user: User;
}

interface AuthContextType {
  user: User | null;
  accounts: StoredAccount[];
  loading: boolean;
  appUsageSeconds: number;
  login: (token: string, user: User) => void;
  switchAccount: (uid: string) => void;
  updateUser: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  accounts: [],
  loading: true,
  appUsageSeconds: 0,
  login: () => {},
  switchAccount: () => {},
  updateUser: () => {},
  logout: () => {},
});

function safeParseJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw || raw === 'undefined' || raw === 'null') {
      localStorage.removeItem(key);
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accounts, setAccounts] = useState<StoredAccount[]>(() =>
    safeParseJson<StoredAccount[]>('graveyarde_accounts', [])
  );

  const [user, setUser] = useState<User | null>(() =>
    safeParseJson<User | null>('graveyarde_user', null)
  );

  const [loading, setLoading] = useState(true);
  const [appUsageSeconds, setAppUsageSeconds] = useState<number>(() => {
    return Number(localStorage.getItem('graveyarde_usage_seconds') || '0') || 0;
  });

  useEffect(() => {
    if (!user) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        setAppUsageSeconds((prev) => {
          const next = prev + 10;
          localStorage.setItem('graveyarde_usage_seconds', String(next));
          return next;
        });
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [user]);

  useEffect(() => {
    const token = localStorage.getItem('graveyarde_token');
    if (!token || token === 'undefined' || token === 'null') {
      localStorage.removeItem('graveyarde_token');
      setLoading(false);
      return;
    }

    apiRequest<{ user: User }>('/auth/me')
      .then((res) => {
        if (res?.user) {
          setUser(res.user);
          localStorage.setItem('graveyarde_user', JSON.stringify(res.user));
        }
      })
      .catch((err: any) => {
        if (err.status === 401) {
          localStorage.removeItem('graveyarde_token');
          localStorage.removeItem('graveyarde_user');
          setUser(null);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const persistAccountsList = (list: StoredAccount[]) => {
    setAccounts(list);
    localStorage.setItem('graveyarde_accounts', JSON.stringify(list));
  };

  const login = (token: string, userData: User) => {
    if (!token || !userData) return;
    localStorage.setItem('graveyarde_token', token);
    localStorage.setItem('graveyarde_user', JSON.stringify(userData));
    setUser(userData);

    const filtered = accounts.filter((a) => a?.user?.uid !== userData.uid);
    persistAccountsList([{ token, user: userData }, ...filtered]);
  };

  const switchAccount = (targetUid: string) => {
    const target = accounts.find((a) => a?.user?.uid === targetUid);
    if (!target) return;
    localStorage.setItem('graveyarde_token', target.token);
    localStorage.setItem('graveyarde_user', JSON.stringify(target.user));
    setUser(target.user);
  };

  const updateUser = (userData: User) => {
    if (!userData) return;
    localStorage.setItem('graveyarde_user', JSON.stringify(userData));
    setUser(userData);
    const updatedList = accounts.map((a) =>
      a?.user?.uid === userData.uid ? { ...a, user: userData } : a
    );
    persistAccountsList(updatedList);
  };

  const logout = () => {
    const currentUid = user?.uid;
    const remaining = accounts.filter((a) => a?.user?.uid !== currentUid);
    persistAccountsList(remaining);

    if (remaining.length > 0) {
      localStorage.setItem('graveyarde_token', remaining[0].token);
      localStorage.setItem('graveyarde_user', JSON.stringify(remaining[0].user));
      setUser(remaining[0].user);
    } else {
      localStorage.removeItem('graveyarde_token');
      localStorage.removeItem('graveyarde_user');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accounts,
        loading,
        appUsageSeconds,
        login,
        switchAccount,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
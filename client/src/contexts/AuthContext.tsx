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

export interface TodayOpenSession {
  id: string;
  openedAt: string; // 24-hour format "HH:MM"
  minutes: number;
}

export interface UsageAnalytics {
  currentDate: string; // "YYYY-MM-DD"
  dailyMinutes: Record<string, number>; // "YYYY-MM-DD" -> exact minutes
  hourlyMinutes: Record<string, number>; // "00".."23" -> cumulative minutes in that 24h hour slot
  todaySessions: TodayOpenSession[];
}

interface AuthContextType {
  user: User | null;
  accounts: StoredAccount[];
  loading: boolean;
  usageAnalytics: UsageAnalytics;
  login: (token: string, user: User) => void;
  switchAccount: (uid: string) => void;
  updateUser: (user: User) => void;
  logout: () => void;
}

function getLocalDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function format24HourTime(d = new Date()): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function loadInitialUsage(): UsageAnalytics {
  const today = getLocalDateKey();
  const nowTime = format24HourTime();
  try {
    const raw = JSON.parse(localStorage.getItem('graveyarde_usage_v2') || 'null');
    if (raw && typeof raw === 'object') {
      // If date crossed 00:00 since last open, start fresh todaySessions while keeping dailyMinutes history
      const isNewDay = raw.currentDate !== today;
      const sessions: TodayOpenSession[] = isNewDay
        ? [{ id: String(Date.now()), openedAt: nowTime, minutes: 0 }]
        : [...(raw.todaySessions || []), { id: String(Date.now()), openedAt: nowTime, minutes: 0 }];

      const next: UsageAnalytics = {
        currentDate: today,
        dailyMinutes: raw.dailyMinutes || { [today]: 0 },
        hourlyMinutes: raw.hourlyMinutes || {},
        todaySessions: sessions,
      };
      localStorage.setItem('graveyarde_usage_v2', JSON.stringify(next));
      return next;
    }
  } catch {
    // fallback below
  }

  const fresh: UsageAnalytics = {
    currentDate: today,
    dailyMinutes: { [today]: 0 },
    hourlyMinutes: {},
    todaySessions: [{ id: String(Date.now()), openedAt: nowTime, minutes: 0 }],
  };
  localStorage.setItem('graveyarde_usage_v2', JSON.stringify(fresh));
  return fresh;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  accounts: [],
  loading: true,
  usageAnalytics: {
    currentDate: getLocalDateKey(),
    dailyMinutes: {},
    hourlyMinutes: {},
    todaySessions: [],
  },
  login: () => {},
  switchAccount: () => {},
  updateUser: () => {},
  logout: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accounts, setAccounts] = useState<StoredAccount[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('graveyarde_accounts') || '[]');
    } catch {
      return [];
    }
  });

  const [user, setUser] = useState<User | null>(() => {
    const cached = localStorage.getItem('graveyarde_user');
    return cached ? (JSON.parse(cached) as User) : null;
  });

  const [loading, setLoading] = useState(true);
  const [usageAnalytics, setUsageAnalytics] = useState<UsageAnalytics>(() => loadInitialUsage());

  // Tick every 1 minute (60,000 ms) while app is visible; automatically rolls over at 00:00 midnight
  useEffect(() => {
    if (!user) return;

    const tickMinute = () => {
      if (document.visibilityState !== 'visible') return;
      const now = new Date();
      const todayKey = getLocalDateKey(now);
      const hourKey = String(now.getHours()).padStart(2, '0');
      const time24 = format24HourTime(now);

      setUsageAnalytics((prev) => {
        const crossedMidnight = prev.currentDate !== todayKey;
        const updatedDaily = {
          ...prev.dailyMinutes,
          [todayKey]: (prev.dailyMinutes[todayKey] || 0) + 1,
        };
        const updatedHourly = {
          ...prev.hourlyMinutes,
          [hourKey]: (prev.hourlyMinutes[hourKey] || 0) + 1,
        };

        let updatedSessions: TodayOpenSession[];
        if (crossedMidnight) {
          updatedSessions = [{ id: String(Date.now()), openedAt: time24, minutes: 1 }];
        } else if (prev.todaySessions.length > 0) {
          updatedSessions = [...prev.todaySessions];
          const lastIdx = updatedSessions.length - 1;
          updatedSessions[lastIdx] = {
            ...updatedSessions[lastIdx],
            minutes: updatedSessions[lastIdx].minutes + 1,
          };
        } else {
          updatedSessions = [{ id: String(Date.now()), openedAt: time24, minutes: 1 }];
        }

        const next: UsageAnalytics = {
          currentDate: todayKey,
          dailyMinutes: updatedDaily,
          hourlyMinutes: updatedHourly,
          todaySessions: updatedSessions,
        };
        localStorage.setItem('graveyarde_usage_v2', JSON.stringify(next));
        return next;
      });
    };

    const interval = setInterval(tickMinute, 60000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const token = localStorage.getItem('graveyarde_token');
    if (!token) {
      setLoading(false);
      return;
    }

    apiRequest<{ user: User }>('/auth/me')
      .then((res) => {
        setUser(res.user);
        localStorage.setItem('graveyarde_user', JSON.stringify(res.user));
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
    localStorage.setItem('graveyarde_token', token);
    localStorage.setItem('graveyarde_user', JSON.stringify(userData));
    setUser(userData);
    const filtered = accounts.filter((a) => a.user.uid !== userData.uid);
    persistAccountsList([{ token, user: userData }, ...filtered]);
  };

  const switchAccount = (targetUid: string) => {
    const target = accounts.find((a) => a.user.uid === targetUid);
    if (!target) return;
    localStorage.setItem('graveyarde_token', target.token);
    localStorage.setItem('graveyarde_user', JSON.stringify(target.user));
    setUser(target.user);
  };

  const updateUser = (userData: User) => {
    localStorage.setItem('graveyarde_user', JSON.stringify(userData));
    setUser(userData);
    const updatedList = accounts.map((a) =>
      a.user.uid === userData.uid ? { ...a, user: userData } : a
    );
    persistAccountsList(updatedList);
  };

  const logout = () => {
    const currentUid = user?.uid;
    const remaining = accounts.filter((a) => a.user.uid !== currentUid);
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
        usageAnalytics,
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
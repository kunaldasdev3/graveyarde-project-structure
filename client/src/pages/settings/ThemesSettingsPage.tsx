import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { apiRequest } from '../../api/http';
import { SettingsLayout } from './SettingsLayout';

export const ThemesSettingsPage: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>(
    () => (localStorage.getItem('graveyarde_theme') as 'dark' | 'light') || 'dark'
  );
  const [toast, setToast] = useState('');

  const applyTheme = async (next: 'dark' | 'light') => {
    setTheme(next);
    localStorage.setItem('graveyarde_theme', next);
    if (next === 'light') {
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.remove('light-theme');
    }
    await apiRequest('/workspace/users/me', {
      method: 'PATCH',
      body: JSON.stringify({ preferences: { theme: next } }),
    }).catch(() => {});
    setToast(`Applied ${next} theme!`);
  };

  return (
    <SettingsLayout title="Themes" toast={toast}>
      <div className="grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => applyTheme('dark')}
          className={`flex items-center gap-3 rounded-2xl border p-5 text-left ${
            theme === 'dark' ? 'border-emerald-500 bg-slate-950' : 'border-slate-800 bg-slate-950/40'
          }`}
        >
          <Moon className="h-6 w-6 text-emerald-400" />
          <div>
            <p className="font-bold">Dark Theme</p>
            <p className="text-xs opacity-75">High-contrast nocturnal mode</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => applyTheme('light')}
          className={`flex items-center gap-3 rounded-2xl border p-5 text-left ${
            theme === 'light' ? 'border-emerald-500 bg-white text-slate-900' : 'border-slate-800 bg-slate-950/40'
          }`}
        >
          <Sun className="h-6 w-6 text-amber-500" />
          <div>
            <p className="font-bold">Light Theme</p>
            <p className="text-xs opacity-75">Full daylight high-contrast mode</p>
          </div>
        </button>
      </div>
    </SettingsLayout>
  );
};
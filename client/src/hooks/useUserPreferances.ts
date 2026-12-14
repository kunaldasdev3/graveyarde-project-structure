import { useEffect, useState } from 'react';

export interface UserPreferences {
  theme: 'dark' | 'light';
  language: string;
  chatColor: string;
  chatFont: 'sans' | 'mono' | 'serif';
  chatFontSize: 'sm' | 'base' | 'lg';
}

const DEFAULT_PREFS: UserPreferences = {
  theme: 'dark',
  language: 'English (US)',
  chatColor: 'emerald',
  chatFont: 'sans',
  chatFontSize: 'base',
};

export function readStoredPreferences(): UserPreferences {
  const theme = (localStorage.getItem('graveyarde_theme') as 'dark' | 'light') || 'dark';
  const language = localStorage.getItem('graveyarde_lang') || 'English (US)';
  try {
    const chat = JSON.parse(localStorage.getItem('graveyarde_chat_prefs') || '{}');
    return {
      theme,
      language,
      chatColor: chat.chatColor || DEFAULT_PREFS.chatColor,
      chatFont: chat.chatFont || DEFAULT_PREFS.chatFont,
      chatFontSize: chat.chatFontSize || DEFAULT_PREFS.chatFontSize,
    };
  } catch {
    return { ...DEFAULT_PREFS, theme, language };
  }
}

export function useUserPreferences(): UserPreferences {
  const [prefs, setPrefs] = useState<UserPreferences>(() => readStoredPreferences());

  useEffect(() => {
    const sync = () => setPrefs(readStoredPreferences());
    window.addEventListener('storage', sync);
    window.addEventListener('graveyarde_prefs_updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('graveyarde_prefs_updated', sync);
    };
  }, []);

  return prefs;
}
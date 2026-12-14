import React, { useState } from 'react';
import { apiRequest } from '../../api/http';
import { SettingsLayout } from './SettingsLayout';

const WORLD_LANGUAGES = [
  'English (US)',
  'English (UK)',
  'हिन्दी (Hindi)',
  'मराठी (Marathi)',
  'বাংলা (Bengali)',
  'தமிழ் (Tamil)',
  'తెలుగు (Telugu)',
  'ગુજરાતી (Gujarati)',
  'ಕನ್ನಡ (Kannada)',
  'മലയാളം (Malayalam)',
  'ਪੰਜਾਬੀ (Punjabi)',
  'Español (Spanish)',
  'Français (French)',
  'Deutsch (German)',
  'Português (Portuguese)',
  'Italiano (Italian)',
  'Русский (Russian)',
  'العربية (Arabic)',
  '中文 (Simplified Chinese)',
  '日本語 (Japanese)',
  '한국어 (Korean)',
  'Türkçe (Turkish)',
  'Tiếng Việt (Vietnamese)',
  'Bahasa Indonesia',
  'Kiswahili (Swahili)',
];

export const LanguageSettingsPage: React.FC = () => {
  const [language, setLanguage] = useState(
    () => localStorage.getItem('graveyarde_lang') || 'English (US)'
  );
  const [toast, setToast] = useState('');

  const handleSave = async () => {
    localStorage.setItem('graveyarde_lang', language);
    await apiRequest('/workspace/users/me', {
      method: 'PATCH',
      body: JSON.stringify({ preferences: { language } }),
    }).catch(() => {});
    setToast(`Language set to ${language}`);
  };

  return (
    <SettingsLayout title="App Language" toast={toast}>
      <div className="space-y-4">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm"
        >
          {WORLD_LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
        <button
          onClick={handleSave}
          className="rounded-lg bg-emerald-500 px-6 py-2 text-sm font-bold text-slate-950"
        >
          Apply Language
        </button>
      </div>
    </SettingsLayout>
  );
};
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface SettingsLayoutProps {
  title: string;
  backTo?: string;
  toast?: string;
  children: React.ReactNode;
}

export const SettingsLayout: React.FC<SettingsLayoutProps> = ({
  title,
  backTo = '/settings',
  toast,
  children,
}) => {
  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <Link
              to={backTo}
              className="rounded-full bg-slate-900 p-2 text-slate-300 transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-xl font-extrabold text-white sm:text-2xl">{title}</h1>
          </div>
          {toast && <span className="text-xs font-bold text-emerald-400">{toast}</span>}
        </div>

        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6">
          {children}
        </div>
      </div>
    </div>
  );
};
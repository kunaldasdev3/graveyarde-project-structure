import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';
import { SettingsLayout } from './SettingsLayout';

export const SavedItemsPage: React.FC = () => {
  const { user } = useAuth();
  const [saved, setSaved] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    apiRequest(`/workspace/users/${user.username}`).then((res: any) => {
      setSaved(res.savedProjects || []);
    });
  }, [user]);

  return (
    <SettingsLayout title="Saved Items">
      <div className="space-y-3">
        {saved.length === 0 ? (
          <p className="text-sm text-slate-400">No saved items yet.</p>
        ) : (
          saved.map((p) => (
            <Link
              key={p.id}
              to={`/projects/${p.slug}`}
              className="block rounded-xl border border-slate-800 bg-slate-950 p-4 hover:border-emerald-500"
            >
              <p className="font-bold text-white">{p.title}</p>
              <p className="mt-1 text-xs text-slate-400">{p.shortDescription}</p>
            </Link>
          ))
        )}
      </div>
    </SettingsLayout>
  );
};
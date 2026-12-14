import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../api/http';
import { useAuth } from '../../contexts/AuthContext';
import { SettingsLayout } from './SettingsLayout';

export const ArchivePage: React.FC = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    apiRequest(`/workspace/users/${user.username}`).then((res: any) => {
      setHistory(res.profile?.statusHistory || []);
    });
  }, [user]);

  return (
    <SettingsLayout title="Archive & Status History">
      <div className="space-y-2">
        {history.length === 0 ? (
          <p className="text-sm text-slate-400">No archived status updates yet.</p>
        ) : (
          history.map((st, idx) => (
            <div key={idx} className="flex justify-between rounded-lg bg-slate-950 p-3 text-xs">
              <span>{st.text}</span>
              <span className="text-slate-400">{new Date(st.createdAt).toLocaleDateString()}</span>
            </div>
          ))
        )}
      </div>
    </SettingsLayout>
  );
};
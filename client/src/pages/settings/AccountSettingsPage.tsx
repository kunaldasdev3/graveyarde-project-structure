import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeftRight, UserPlus } from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth, User } from '../../contexts/AuthContext';
import { SettingsLayout } from './SettingsLayout';

export const AccountSettingsPage: React.FC = () => {
  const { user, accounts, switchAccount, updateUser } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [education, setEducation] = useState('');
  const [qualification, setQualification] = useState('');
  const [statusText, setStatusText] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!user) return;
    apiRequest(`/workspace/users/${user.username}`).then((res: any) => {
      const p = res.profile;
      setFullName(p.fullName || '');
      setBio(p.bio || '');
      setEducation(p.education || '');
      setQualification(p.qualification || '');
      setStatusText(p.statusText || '');
      setAvatarUrl(p.avatarUrl || '');
      setSkillsInput((p.skills || []).join(', '));
    });
  }, [user]);

  const handleDpUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      alert('Please select an image under 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') setAvatarUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setToast('');
    try {
      const res = await apiRequest<{ user: User }>('/workspace/users/me', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName,
          bio,
          education,
          qualification,
          statusText,
          avatarUrl,
          skills: skillsInput.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      });
      updateUser(res.user);
      setToast('Account saved!');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SettingsLayout title="Account, DP & Qualifications" toast={toast}>
      <form onSubmit={handleSave} className="space-y-4">
        <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-800 text-xl font-bold text-emerald-400">
            {avatarUrl ? (
              <img src={avatarUrl} alt="DP" className="h-full w-full object-cover" />
            ) : (
              fullName.charAt(0).toUpperCase()
            )}
          </div>
          <div className="flex-1 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">Change Profile Photo (DP)</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleDpUpload}
              className="block w-full text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-500 file:px-3 file:py-1 file:text-xs file:font-bold file:text-slate-950"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-400">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400">Live Status</label>
            <input
              type="text"
              value={statusText}
              onChange={(e) => setStatusText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400">Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-400">Education</label>
            <input
              type="text"
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400">Qualification</label>
            <input
              type="text"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400">Skills (comma separated)</label>
          <input
            type="text"
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-full bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
        >
          {saving ? 'Saving...' : 'Save Account Changes'}
        </button>
      </form>

      {/* Multi-Account Switch & Add */}
      <div className="mt-6 space-y-3 border-t border-slate-800 pt-5">
        <p className="text-xs font-bold uppercase text-slate-400">Multi-Account Controls</p>

        {accounts.length > 1 && (
          <div className="space-y-1.5">
            {accounts.map((acc) => (
              <button
                key={acc.user.uid}
                type="button"
                onClick={() => {
                  switchAccount(acc.user.uid);
                  navigate('/profile');
                }}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-xs font-bold ${
                  acc.user.uid === user?.uid
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                    : 'border-slate-800 bg-slate-950 text-slate-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  Switch to @{acc.user.username}
                </span>
                {acc.user.uid === user?.uid && <span>Active</span>}
              </button>
            ))}
          </div>
        )}

        <Link
          to="/auth?addAccount=true"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950 py-3 text-xs font-bold text-emerald-400 hover:border-emerald-500"
        >
          <UserPlus className="h-4 w-4" />
          Add Account / Create New Account
        </Link>
      </div>
    </SettingsLayout>
  );
};
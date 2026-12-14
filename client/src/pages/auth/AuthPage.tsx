import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../api/http';
import { useAuth, User } from '../../contexts/AuthContext';

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const isAddingAnother = searchParams.get('addAccount') === 'true';

  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [skills, setSkills] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { user, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !isAddingAnother) {
      navigate('/');
    }
  }, [user, isAddingAnother, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister
        ? {
            fullName,
            username,
            email: emailOrUsername,
            password,
            skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
          }
        : {
            identifier: emailOrUsername,
            password,
          };

      const res = await apiRequest<{ token: string; user: User }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      login(res.token, res.user);
      navigate('/profile');
    } catch (err: any) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-slate-950 px-4 text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/85 p-7 shadow-2xl">
        <h1 className="text-2xl font-extrabold text-white">
          {isAddingAnother
            ? isRegister
              ? 'Create Another Account'
              : 'Add Existing Account'
            : isRegister
            ? 'Create GRAVEYARDE Account'
            : 'Sign In to GRAVEYARDE'}
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-emerald-400">
          <ShieldCheck className="h-4 w-4" />
          {isAddingAnother
            ? 'Your previous account stays logged in for instant switching'
            : 'Stays logged in on 1 Mobile + 1 PC until you log out'}
        </p>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/50 bg-rose-500/15 p-3.5 text-xs font-medium text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                  placeholder="Kunal Das"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                  placeholder="kunal_builds"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300">
              {isRegister ? 'Email Address' : 'Email or Username'}
            </label>
            <input
              type={isRegister ? 'email' : 'text'}
              required
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              placeholder={isRegister ? 'you@example.com' : 'you@example.com or kunal_builds'}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300">Password</label>
            <div className="relative mt-1">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-3.5 pr-10 text-sm text-white"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-emerald-400"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-slate-300">Skills (comma separated)</label>
              <input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                placeholder="React, Unity, Science Practicals"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            {submitting ? 'Connecting...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">
          {isRegister ? 'Already have an account?' : "Don't have an account yet?"}{' '}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            className="font-bold text-emerald-400 hover:underline"
          >
            {isRegister ? 'Sign In' : 'Create Account'}
          </button>
        </div>
      </div>
    </div>
  );
};
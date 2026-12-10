import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useSignupMutation } from '../api/api';
import { AuthShell } from '../components/AuthShell';
import { homePath } from '../components/Layout';
import { apiError } from '../lib/apiError';
import { useAppSelector } from '../store/hooks';

export function SignupPage() {
  const user = useAppSelector((s) => s.auth.user);
  const navigate = useNavigate();
  const [signup, { isLoading }] = useSignupMutation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Already logged in hai toh signup page ka kaam nahi
  if (user) return <Navigate to={homePath(user.role)} replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) return setError('Password must be at least 8 characters');
    if (password !== confirm) return setError('Passwords do not match');

    try {
      await signup({ email, password }).unwrap();
      // Tokens ignore: auto-login nahi. User ko login page par bhejo
      navigate('/login', { replace: true, state: { registered: true, email } });
    } catch (err) {
      setError(apiError(err, 'Could not create account'));
    }
  };

  return (
    <AuthShell subtitle="Create your account">
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Password</label>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <p className="mt-1 text-xs text-gray-500">At least 8 characters</p>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Confirm password</label>
          <input className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        </div>

        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <button className="btn w-full" disabled={isLoading}>
          {isLoading ? 'Creating…' : 'Sign up'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-indigo-600 hover:underline">Login</Link>
      </p>
    </AuthShell>
  );
}
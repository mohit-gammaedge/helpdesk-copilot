// import { useState } from 'react';
// import { Navigate, useNavigate } from 'react-router-dom';
// import { useLoginMutation, useSignupMutation } from '../api/api';
// import { homePath } from '../components/Layout';
// import { setCredentials } from '../store/authSlice';
// import { useAppDispatch, useAppSelector } from '../store/hooks';

// export function LoginPage() {
//   const user = useAppSelector((s) => s.auth.user);
//   const dispatch = useAppDispatch();
//   const navigate = useNavigate();
//   const [mode, setMode] = useState<'login' | 'signup'>('login');
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [login, { isLoading: l1, error: e1 }] = useLoginMutation();
//   const [signup, { isLoading: l2, error: e2 }] = useSignupMutation();

//   if (user) return <Navigate to={homePath(user.role)} replace />;

//   const submit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       const res = await (mode === 'login' ? login : signup)({ email, password }).unwrap();
//       dispatch(setCredentials(res));
//       navigate(homePath(res.user.role));
//     } catch { /* error neeche dikhega */ }
//   };

//   const error = (mode === 'login' ? e1 : e2) as { data?: { error?: { message?: string } } } | undefined;

//   return (
//     <form onSubmit={submit} style={{ maxWidth: 320, margin: '80px auto', display: 'grid', gap: 8, fontFamily: 'system-ui' }}>
//       <h2>{mode === 'login' ? 'Login' : 'Sign up'}</h2>
//       <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
//       <input type="password" placeholder="Password (min 8)" value={password} onChange={(e) => setPassword(e.target.value)} required />
//       <button disabled={l1 || l2}>{mode === 'login' ? 'Login' : 'Create account'}</button>
//       {error && <p style={{ color: 'crimson' }}>{error.data?.error?.message ?? 'Something went wrong'}</p>}
//       <button type="button" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
//         {mode === 'login' ? 'New here? Sign up' : 'Have an account? Login'}
//       </button>
//     </form>
//   );
// }

import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useLoginMutation } from '../api/api';
import { AuthShell } from '../components/AuthShell';
import { homePath } from '../components/Layout';
import { apiError } from '../lib/apiError';
import { setCredentials } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

export function LoginPage() {
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [login, { isLoading }] = useLoginMutation();

  // Signup se aaye ho toh state mein registered + email hoti hai
  const fromSignup = location.state as { registered?: boolean; email?: string } | null;

  const [email, setEmail] = useState(fromSignup?.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (user) return <Navigate to={homePath(user.role)} replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await login({ email, password }).unwrap();
      dispatch(setCredentials(res));
      navigate(homePath(res.user.role), { replace: true }); // role ke hisaab se page
    } catch (err) {
      setError(apiError(err, 'Login failed'));
    }
  };

  return (
    <AuthShell subtitle="Sign in to continue">
      {fromSignup?.registered && (
        <p className="mb-3 rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
          Account created. Please login.
        </p>
      )}
      <form onSubmit={submit} className="space-y-3">
        <div className='pt-2 pb-1'>
          <label className="mb-1 block text-sm font-medium text-gray-700 text-start">Email</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus={!fromSignup?.email} />
        </div>
        <div className='pt-2 pb-1'>
          <label className="mb-1 block text-sm font-medium text-gray-700 text-start">Password</label>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus={!!fromSignup?.email} />
        </div>

        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <button className="btn w-full" disabled={isLoading}>
          {isLoading ? 'Signing in…' : 'Login'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-gray-600 pt-2">
        New here?{' '}
        <Link to="/signup" className="font-medium text-indigo-600 hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}
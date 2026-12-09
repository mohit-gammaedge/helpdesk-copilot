import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useLoginMutation, useSignupMutation } from '../api/api';
import { homePath } from '../components/Layout';
import { setCredentials } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

export function LoginPage() {
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [login, { isLoading: l1, error: e1 }] = useLoginMutation();
  const [signup, { isLoading: l2, error: e2 }] = useSignupMutation();

  if (user) return <Navigate to={homePath(user.role)} replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await (mode === 'login' ? login : signup)({ email, password }).unwrap();
      dispatch(setCredentials(res));
      navigate(homePath(res.user.role));
    } catch { /* error neeche dikhega */ }
  };

  const error = (mode === 'login' ? e1 : e2) as { data?: { error?: { message?: string } } } | undefined;

  return (
    <form onSubmit={submit} style={{ maxWidth: 320, margin: '80px auto', display: 'grid', gap: 8, fontFamily: 'system-ui' }}>
      <h2>{mode === 'login' ? 'Login' : 'Sign up'}</h2>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password (min 8)" value={password} onChange={(e) => setPassword(e.target.value)} required />
      <button disabled={l1 || l2}>{mode === 'login' ? 'Login' : 'Create account'}</button>
      {error && <p style={{ color: 'crimson' }}>{error.data?.error?.message ?? 'Something went wrong'}</p>}
      <button type="button" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
        {mode === 'login' ? 'New here? Sign up' : 'Have an account? Login'}
      </button>
    </form>
  );
}
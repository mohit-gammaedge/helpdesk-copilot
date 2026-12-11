import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthResponse, Tokens, User } from '../types';

type AuthState = { user: User | null; accessToken: string | null; refreshToken: string | null };

const KEY = 'helpdesk-auth';

function load(): AuthState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as AuthState;
  } catch { /* storage empty/blocked */ }
  return { user: null, accessToken: null, refreshToken: null };
}

export const persist = (s: AuthState) => {
  try {
    if (s.accessToken) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch { /* ignore */ }
};

const authSlice = createSlice({
  name: 'auth',
  initialState: load(),
  reducers: {
    setCredentials: (_s, a: PayloadAction<AuthResponse>) => ({
      user: a.payload.user,
      accessToken: a.payload.accessToken,
      refreshToken: a.payload.refreshToken,
    }),
    setTokens: (s, a: PayloadAction<Tokens>) => {
      s.accessToken = a.payload.accessToken;
      s.refreshToken = a.payload.refreshToken;
    },
    logout: () => ({ user: null, accessToken: null, refreshToken: null }),
  },
});

export const { setCredentials, setTokens, logout } = authSlice.actions;
export default authSlice.reducer;
import { Link, Navigate, Outlet } from 'react-router-dom';
import { ticketsApi } from '../api/api';
import { logout } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { Role } from '../types';

export function homePath(role: Role) {
  return role === 'customer' ? '/tickets' : '/queue';
}

// Login ke bina andar nahi jaane dega
export function Layout() {
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  if (!user) return <Navigate to="/login" replace />;

  const onLogout = () => {
    dispatch(logout());
    dispatch(ticketsApi.util.resetApiState()); // pichhle user ka cached data hatao
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 16, fontFamily: 'system-ui' }}>
      <header style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 24 }}>
        <strong>HelpDesk Copilot</strong>
        <Link to={homePath(user.role)}>{user.role === 'customer' ? 'My tickets' : 'Queue'}</Link>
        <span style={{ marginLeft: 'auto' }}>
          {user.email} ({user.role})
        </span>
        <button onClick={onLogout}>Logout</button>
      </header>
      <Outlet />
    </div>
  );
}

// Role check: galat role ko uske home par bhej do (backend 403 phir bhi asli security hai)
export function RoleRoute({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
  const user = useAppSelector((s) => s.auth.user)!;
  return allow.includes(user.role) ? <>{children}</> : <Navigate to={homePath(user.role)} replace />;
}
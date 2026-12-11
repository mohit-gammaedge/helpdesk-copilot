// NotFoundPage.tsx
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="card px-6 py-20 text-center">
      <p className="text-5xl font-semibold text-brand-500">404</p>
      <p className="mt-3 text-lg font-semibold text-gray-900">Page not found</p>
      <p className="mt-1 text-sm text-gray-500">The page you are looking for does not exist.</p>
      <Link to="/dashboard" className="btn mt-6">Go to dashboard</Link>
    </div>
  );
}
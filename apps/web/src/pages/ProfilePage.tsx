import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/ui/PageHeader';
import { displayName } from '../lib/format';
import { useAppSelector } from '../store/hooks';

export function ProfilePage() {
  const user = useAppSelector((s) => s.auth.user)!;
  const name = displayName(user);

  return (
    <>
      <PageHeader title="Profile" subtitle="Your account information." />
      <div className="card max-w-2xl p-6">
        <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
          <Avatar name={name} size="lg" />
          <div>
            <p className="text-lg font-semibold text-gray-900">{name}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
        </div>
        <dl className="grid gap-5 pt-6 sm:grid-cols-2">
          <div><dt className="text-xs font-medium uppercase tracking-wide text-gray-400">Full name</dt><dd className="mt-1 text-sm text-gray-800">{name}</dd></div>
          <div><dt className="text-xs font-medium uppercase tracking-wide text-gray-400">Email</dt><dd className="mt-1 text-sm text-gray-800">{user.email}</dd></div>
          <div><dt className="text-xs font-medium uppercase tracking-wide text-gray-400">Role</dt><dd className="mt-1"><Badge value={user.role} /></dd></div>
        </dl>
      </div>
    </>
  );
}
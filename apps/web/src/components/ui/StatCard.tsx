import type { LucideIcon } from 'lucide-react';

const tones = {
  brand: 'bg-brand-50 text-brand-600',
  blue: 'bg-blue-50 text-blue-600',
  amber: 'bg-amber-50 text-amber-600',
  green: 'bg-green-50 text-green-600',
};

export function StatCard({ label, value, icon: Icon, tone, loading }: {
  label: string; value: number; icon: LucideIcon; tone: keyof typeof tones; loading?: boolean;
}) {
  return (
    <div className="card p-5">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon size={22} />
      </div>
      <p className="mt-4 text-sm text-gray-500">{label}</p>
      {loading ? (
        <div className="mt-1 h-8 w-16 animate-pulse rounded bg-gray-100" />
      ) : (
        <p className="mt-1 text-3xl font-semibold text-gray-900">{value}</p>
      )}
    </div>
  );
}
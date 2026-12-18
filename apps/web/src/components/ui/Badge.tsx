import { labelize } from '../../lib/format';

const colors: Record<string, string> = {
  open: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  in_progress: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  resolved: 'bg-green-50 text-green-700 ring-green-600/20',
  closed: 'bg-gray-100 text-gray-600 ring-gray-500/20',
  low: 'bg-gray-100 text-gray-600 ring-gray-500/20',
  medium: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  high: 'bg-orange-50 text-orange-700 ring-orange-600/20',
  urgent: 'bg-red-50 text-red-700 ring-red-600/20',
  customer: 'bg-gray-100 text-gray-700 ring-gray-500/20',
  agent: 'bg-brand-50 text-brand-600 ring-brand-500/20',
  admin: 'bg-purple-50 text-purple-700 ring-purple-600/20',

  positive: 'bg-green-50 text-green-700 ring-green-600/20',
  neutral: 'bg-gray-100 text-gray-600 ring-gray-500/20',
  negative: 'bg-red-50 text-red-700 ring-red-600/20',

  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  ready: 'bg-green-50 text-green-700 ring-green-600/20',
  failed: 'bg-red-50 text-red-700 ring-red-600/20',
};

export function Badge({ value }: { value: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${colors[value] ?? 'bg-gray-100 text-gray-700 ring-gray-500/20'}`}>
      {labelize(value)}
    </span>
  );
}
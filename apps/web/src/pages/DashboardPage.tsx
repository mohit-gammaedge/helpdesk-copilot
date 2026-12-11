import { Archive, CircleCheck, Inbox, Loader, Plus, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useListTicketsQuery, useTicketStatsQuery } from '../api/api';
import { CreateTicketModal } from '../components/CreateTicketModal';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { displayName, formatDate } from '../lib/format';
import { useAppSelector } from '../store/hooks';

const bars = [
  { key: 'open', label: 'Open', color: 'bg-blue-500' },
  { key: 'in_progress', label: 'In progress', color: 'bg-amber-500' },
  { key: 'resolved', label: 'Resolved', color: 'bg-green-500' },
  { key: 'closed', label: 'Closed', color: 'bg-gray-400' },
] as const;

export function DashboardPage() {
  const user = useAppSelector((s) => s.auth.user)!;
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const { data: stats, isLoading } = useTicketStatsQuery();
  const { data: recent, isLoading: recentLoading } = useListTicketsQuery({ limit: 5 });
  const isCustomer = user.role === 'customer';
  const total = stats?.total ?? 0;

  return (
    <>
      <PageHeader
        title={`Welcome back, ${displayName(user).split(' ')[0]}`}
        subtitle={isCustomer ? 'Here is an overview of your support tickets.' : 'Here is an overview of all support tickets.'}
        actions={
          isCustomer && (
            <button className="btn" onClick={() => setModalOpen(true)}>
              <Plus size={18} /> Add ticket
            </button>
          )
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total tickets" value={stats?.total ?? 0} icon={Ticket} tone="brand" loading={isLoading} />
        <StatCard label="Open" value={stats?.open ?? 0} icon={Inbox} tone="blue" loading={isLoading} />
        <StatCard label="In progress" value={stats?.in_progress ?? 0} icon={Loader} tone="amber" loading={isLoading} />
        <StatCard label="Resolved" value={stats?.resolved ?? 0} icon={CircleCheck} tone="green" loading={isLoading} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <h3 className="font-semibold text-gray-900">Recent tickets</h3>
            <Link to="/tickets" className="text-sm font-medium text-brand-500 hover:underline">View all</Link>
          </div>
          {recentLoading ? (
            <div className="space-y-3 p-5">{[0, 1, 2].map((i) => <div key={i} className="h-10 animate-pulse rounded bg-gray-100" />)}</div>
          ) : recent?.items.length ? (
            <ul className="divide-y divide-gray-100">
              {recent.items.map((t) => (
                <li key={t.id}>
                  <button onClick={() => navigate(`/tickets/${t.id}`)} className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-gray-50">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">{t.subject}</p>
                      <p className="text-xs text-gray-500">{t.customer.name || t.customer.email} · {formatDate(t.createdAt)}</p>
                    </div>
                    <Badge value={t.status} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-gray-500">No tickets yet.</p>
          )}
        </section>

        <section className="card p-5">
          <h3 className="mb-4 flex items-center gap-2 font-semibold text-gray-900"><Archive size={18} className="text-gray-400" /> Tickets by status</h3>
          <div className="space-y-4">
            {bars.map((b) => {
              const count = stats?.[b.key] ?? 0;
              const pct = total ? Math.round((count / total) * 100) : 0;
              return (
                <div key={b.key}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-gray-600">{b.label}</span>
                    <span className="font-medium text-gray-900">{count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100">
                    <div className={`h-2 rounded-full ${b.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {isCustomer && <CreateTicketModal open={modalOpen} onClose={() => setModalOpen(false)} />}
    </>
  );
}
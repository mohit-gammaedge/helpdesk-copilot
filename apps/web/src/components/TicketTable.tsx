import { Inbox } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useListTicketsQuery } from '../api/api';
import { formatDate, labelize } from '../lib/format';
import type { TicketFilters } from '../types';
import { Badge } from './ui/Badge';

import { Sparkles } from 'lucide-react';
import { useEffect } from 'react';
import { useAppSelector } from '../store/hooks';

const COLS = 5;

function Rows({ filters, cursor, isLast, onMore }: {
  filters: TicketFilters; cursor?: string; isLast: boolean; onMore: (c: string) => void;
}) {
  // const navigate = useNavigate();
  // const { data, isLoading, isError, refetch } = useListTicketsQuery({ ...filters, cursor, limit: 10 });

    const navigate = useNavigate();
  const isStaff = useAppSelector((s) => s.auth.user?.role !== 'customer');
  const [poll, setPoll] = useState(0);
  const { data, isLoading, isError, refetch } = useListTicketsQuery(
    { ...filters, cursor, limit: 10 },
    { pollingInterval: poll, skipPollingIfUnfocused: true },
  );

  // Agent ko kisi ticket ka triage pending dikhe toh list apne aap refresh ho
  const anyPending = data?.items.some((i) => i.triageStatus === 'pending') ?? false;
  useEffect(() => setPoll(anyPending && isStaff ? 5000 : 0), [anyPending, isStaff]);

  if (isLoading) {
    return (
      <tbody>
        {Array.from({ length: 5 }).map((_, i) => (
          <tr key={i} className="border-b border-gray-100">
            {Array.from({ length: COLS }).map((_, j) => (
              <td key={j} className="px-5 py-4"><div className="h-4 animate-pulse rounded bg-gray-100" /></td>
            ))}
          </tr>
        ))}
      </tbody>
    );
  }

  if (isError || !data) {
    return (
      <tbody>
        <tr>
          <td colSpan={COLS} className="px-5 py-10 text-center text-sm text-red-600">
            Failed to load tickets.{' '}
            <button className="font-medium underline" onClick={() => refetch()}>Retry</button>
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      {data.items.map((t) => (
        <tr
          key={t.id}
          onClick={() => navigate(`/tickets/${t.id}`)}
          className="cursor-pointer border-b border-gray-100 transition-colors hover:bg-gray-50 wrap-anywhere"
        >
          <td className="px-5 py-4">
            <Link to={`/tickets/${t.id}`} onClick={(e) => e.stopPropagation()} className="font-medium text-gray-900 hover:text-brand-600 break-words wrap-anywhere">
              {t.subject}
            </Link>
            <p className="mt-0.5 text-xs text-gray-500">#{t.id.slice(0, 8)} · {t.customer.name || t.customer.email}</p>
          </td>
          <td className="px-5 py-4"><Badge value={t.status} /></td>
          <td className="px-5 py-4"><Badge value={t.priority} /></td>
          {/* <td className="px-5 py-4 text-gray-600">{t.category ? labelize(t.category) : '—'}</td> */}
                    <td className="px-5 py-4 text-gray-600">
            {isStaff && t.triageStatus === 'pending' ? (
              <span className="inline-flex items-center gap-1 text-xs text-violet-600">
                <Sparkles size={12} className="animate-pulse" /> Analysing…
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                {t.category ? labelize(t.category) : '—'}
                {isStaff && t.aiCategory && t.category === t.aiCategory && (
                  <Sparkles size={12} className="text-violet-500" aria-label="AI-generated" />
                )}
              </span>
            )}
          </td>
          <td className="whitespace-nowrap px-5 py-4 text-gray-600">{formatDate(t.createdAt)}</td>
        </tr>
      ))}

      {isLast && data.items.length === 0 && cursor === undefined && (
        <tr>
          <td colSpan={COLS} className="px-5 py-14 text-center">
            <Inbox className="mx-auto text-gray-300" size={40} />
            <p className="mt-3 font-medium text-gray-900">No tickets found</p>
            <p className="mt-1 text-sm text-gray-500">Tickets matching your filters will appear here.</p>
          </td>
        </tr>
      )}

      {isLast && data.nextCursor && (
        <tr>
          <td colSpan={COLS} className="px-5 py-4 text-center">
            <button className="btn-secondary" onClick={() => onMore(data.nextCursor!)}>Load more</button>
          </td>
        </tr>
      )}
    </tbody>
  );
}

export function TicketTable({ filters }: { filters: TicketFilters }) {
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-5 py-3">Ticket</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Priority</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Created</th>
            </tr>
          </thead>
          {cursors.map((c, i) => (
            <Rows
              key={c ?? 'first'}
              filters={filters}
              cursor={c}
              isLast={i === cursors.length - 1}
              onMore={(next) => setCursors((prev) => [...prev, next])}
            />
          ))}
        </table>
      </div>
    </div>
  );
}
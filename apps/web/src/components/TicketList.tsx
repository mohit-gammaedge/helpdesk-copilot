import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useListTicketsQuery } from '../api/api';
import type { TicketFilters } from '../types';

function Page({ filters, cursor, isLast, onMore }: {
  filters: TicketFilters; cursor?: string; isLast: boolean; onMore: (c: string) => void;
}) {
  const { data, isLoading, isError } = useListTicketsQuery({ ...filters, cursor, limit: 10 });
  if (isLoading) return <p>Loading…</p>;
  if (isError || !data) return <p style={{ color: 'crimson' }}>Failed to load tickets</p>;

  return (
    <>
      {data.items.map((t) => (
        <li key={t.id} style={{ padding: '8px 0', borderBottom: '1px solid #ddd' }}>
          <Link to={`/tickets/${t.id}`}>{t.subject}</Link>
          <small style={{ marginLeft: 8 }}>
            [{t.status}] [{t.priority}] {t.category ?? 'uncategorised'} · {t.customer.email}
          </small>
        </li>
      ))}
      {isLast && data.nextCursor && <button onClick={() => onMore(data.nextCursor!)}>Load more</button>}
      {isLast && data.items.length === 0 && cursor === undefined && <p>No tickets found.</p>}
    </>
  );
}

// Har page apni alag query hai: tag invalidation par har page apne aap refetch hota hai
export function TicketList({ filters }: { filters: TicketFilters }) {
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
  return (
    <ul style={{ listStyle: 'none', padding: 0 }}>
      {cursors.map((c, i) => (
        <Page
          key={c ?? 'first'}
          filters={filters}
          cursor={c}
          isLast={i === cursors.length - 1}
          onMore={(next) => setCursors((prev) => [...prev, next])}
        />
      ))}
    </ul>
  );
}
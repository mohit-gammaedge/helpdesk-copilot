// import { useState } from 'react';
// import { Link } from 'react-router-dom';
// import { useListTicketsQuery } from '../api/api';
// import type { TicketFilters } from '../types';

// function Page({ filters, cursor, isLast, onMore }: {
//   filters: TicketFilters; cursor?: string; isLast: boolean; onMore: (c: string) => void;
// }) {
//   const { data, isLoading, isError } = useListTicketsQuery({ ...filters, cursor, limit: 10 });
//   if (isLoading) return <p>Loading…</p>;
//   if (isError || !data) return <p style={{ color: 'crimson' }}>Failed to load tickets</p>;

//   return (
//     <>
//       {data.items.map((t) => (
//         <li key={t.id} style={{ padding: '8px 0', borderBottom: '1px solid #ddd' }}>
//           <Link to={`/tickets/${t.id}`}>{t.subject}</Link>
//           <small style={{ marginLeft: 8 }}>
//             [{t.status}] [{t.priority}] {t.category ?? 'uncategorised'} · {t.customer.email}
//           </small>
//         </li>
//       ))}
//       {isLast && data.nextCursor && <button onClick={() => onMore(data.nextCursor!)}>Load more</button>}
//       {isLast && data.items.length === 0 && cursor === undefined && <p>No tickets found.</p>}
//     </>
//   );
// }

// // Har page apni alag query hai: tag invalidation par har page apne aap refetch hota hai
// export function TicketList({ filters }: { filters: TicketFilters }) {
//   const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
//   return (
//     <ul style={{ listStyle: 'none', padding: 0 }}>
//       {cursors.map((c, i) => (
//         <Page
//           key={c ?? 'first'}
//           filters={filters}
//           cursor={c}
//           isLast={i === cursors.length - 1}
//           onMore={(next) => setCursors((prev) => [...prev, next])}
//         />
//       ))}
//     </ul>
//   );
// }

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useListTicketsQuery } from '../api/api';
import type { TicketFilters } from '../types';
import { Badge } from './Badge';

function Page({ filters, cursor, isLast, onMore }: {
  filters: TicketFilters; cursor?: string; isLast: boolean; onMore: (c: string) => void;
}) {
  const { data, isLoading, isError } = useListTicketsQuery({ ...filters, cursor, limit: 10 });

  if (isLoading) return <li className="py-4 text-sm text-gray-500">Loading…</li>;
  if (isError || !data) return <li className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">Failed to load tickets</li>;

  return (
    <>
      {data.items.map((t) => (
        <li key={t.id}>
          <Link to={`/tickets/${t.id}`} className="card flex items-start justify-between gap-3 hover:border-indigo-300">
            <div className="min-w-0">
              <p className="truncate font-medium text-gray-900">{t.subject}</p>
              <p className="mt-0.5 text-xs text-gray-500">
                {t.customer.email} · {new Date(t.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
              <Badge value={t.status} />
              <Badge value={t.priority} />
              <span className="text-xs text-gray-500">{t.category ?? 'uncategorised'}</span>
            </div>
          </Link>
        </li>
      ))}
      {isLast && data.items.length === 0 && cursor === undefined && (
        <li className="py-6 text-center text-sm text-gray-500">No tickets found.</li>
      )}
      {isLast && data.nextCursor && (
        <li className="pt-2 text-center">
          <button className="btn-ghost" onClick={() => onMore(data.nextCursor!)}>Load more</button>
        </li>
      )}
    </>
  );
}

// Har page apni alag query hai: tag invalidation par har page apne aap refetch hota hai
export function TicketList({ filters }: { filters: TicketFilters }) {
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
  return (
    <ul className="space-y-2">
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
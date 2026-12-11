// import { TicketList } from '../components/TicketList';
// import { setFilters } from '../store/uiSlice';
// import { useAppDispatch, useAppSelector } from '../store/hooks';
// import type { Priority, TicketStatus } from '../types';

// const val = <T extends string>(v: string) => (v === '' ? undefined : (v as T));

// export function QueuePage() {
//   const filters = useAppSelector((s) => s.ui.filters);
//   const dispatch = useAppDispatch();

//   return (
//     <>
//       <h3>Ticket queue</h3>
//       <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
//         <select value={filters.status ?? ''} onChange={(e) => dispatch(setFilters({ ...filters, status: val<TicketStatus>(e.target.value) }))}>
//           <option value="">All status</option>
//           {['open', 'in_progress', 'resolved', 'closed'].map((s) => <option key={s}>{s}</option>)}
//         </select>
//         <select value={filters.priority ?? ''} onChange={(e) => dispatch(setFilters({ ...filters, priority: val<Priority>(e.target.value) }))}>
//           <option value="">All priority</option>
//           {['low', 'medium', 'high', 'urgent'].map((s) => <option key={s}>{s}</option>)}
//         </select>
//         <select value={filters.category ?? ''} onChange={(e) => dispatch(setFilters({ ...filters, category: val(e.target.value) }))}>
//           <option value="">All category</option>
//           {['billing', 'technical', 'account', 'feature_request', 'other'].map((s) => <option key={s}>{s}</option>)}
//         </select>
//       </div>
//       {/* key badalte hi list reset hoti hai: filter change par pagination 1st page se shuru */}
//       <TicketList key={JSON.stringify(filters)} filters={filters} />
//     </>
//   );
// }

import { TicketList } from '../components/TicketList';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setFilters } from '../store/uiSlice';
import type { Priority, TicketStatus } from '../types';

const val = <T extends string>(v: string) => (v === '' ? undefined : (v as T));

export function QueuePage() {
  const filters = useAppSelector((s) => s.ui.filters);
  const dispatch = useAppDispatch();

  return (
    <>
      <h2 className="mb-3 text-lg font-semibold text-gray-900">Ticket queue</h2>
      <div className="mb-4 flex flex-wrap gap-2">
        <select className="input w-auto" value={filters.status ?? ''} onChange={(e) => dispatch(setFilters({ ...filters, status: val<TicketStatus>(e.target.value) }))}>
          <option value="">All status</option>
          {['open', 'in_progress', 'resolved', 'closed'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="input w-auto" value={filters.priority ?? ''} onChange={(e) => dispatch(setFilters({ ...filters, priority: val<Priority>(e.target.value) }))}>
          <option value="">All priority</option>
          {['low', 'medium', 'high', 'urgent'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="input w-auto" value={filters.category ?? ''} onChange={(e) => dispatch(setFilters({ ...filters, category: val(e.target.value) }))}>
          <option value="">All category</option>
          {['billing', 'technical', 'account', 'feature_request', 'other'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {/* key badalte hi list reset hoti hai: filter change par pagination pehle page se shuru */}
      <TicketList key={JSON.stringify(filters)} filters={filters} />
    </>
  );
}
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { CreateTicketModal } from '../components/CreateTicketModal';
import { TicketTable } from '../components/TicketTable';
import { PageHeader } from '../components/ui/PageHeader';
import { labelize } from '../lib/format';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setFilters } from '../store/uiSlice';
import type { Priority, TicketFilters, TicketStatus } from '../types';

const val = <T extends string>(v: string) => (v === '' ? undefined : (v as T));

export function TicketsPage({ status }: { status?: TicketStatus }) {
  const user = useAppSelector((s) => s.auth.user)!;
  const filters = useAppSelector((s) => s.ui.filters);
  const dispatch = useAppDispatch();
  const [modalOpen, setModalOpen] = useState(false);

  const isCustomer = user.role === 'customer';
  // Status wale routes (/tickets/open etc.) par route ka status filter par override karta hai
  const effective: TicketFilters = { ...filters, ...(status ? { status } : {}) };

  const title = status ? `${labelize(status)} tickets` : isCustomer ? 'My tickets' : 'All tickets';
  const subtitle = isCustomer ? 'Track the status of your support requests.' : 'Review and manage customer tickets.';

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          isCustomer && (
            <button className="btn" onClick={() => setModalOpen(true)}>
              <Plus size={18} /> Add ticket
            </button>
          )
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        {!status && (
          <select className="input w-auto" aria-label="Filter by status" value={filters.status ?? ''} onChange={(e) => dispatch(setFilters({ ...filters, status: val<TicketStatus>(e.target.value) }))}>
            <option value="">All status</option>
            {['open', 'in_progress', 'resolved', 'closed'].map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
          </select>
        )}
        <select className="input w-auto" aria-label="Filter by priority" value={filters.priority ?? ''} onChange={(e) => dispatch(setFilters({ ...filters, priority: val<Priority>(e.target.value) }))}>
          <option value="">All priority</option>
          {['low', 'medium', 'high', 'urgent'].map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </select>
        <select className="input w-auto" aria-label="Filter by category" value={filters.category ?? ''} onChange={(e) => dispatch(setFilters({ ...filters, category: val(e.target.value) }))}>
          <option value="">All category</option>
          {['billing', 'technical', 'account', 'feature_request', 'other'].map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </select>
      </div>

      {/* key badalte hi pagination pehle page se shuru */}
      <TicketTable key={JSON.stringify(effective)} filters={effective} />

      {isCustomer && <CreateTicketModal open={modalOpen} onClose={() => setModalOpen(false)} />}
    </>
  );
}
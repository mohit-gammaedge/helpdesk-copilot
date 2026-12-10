// import { useState } from 'react';
// import { Link, useParams } from 'react-router-dom';
// import { useAddMessageMutation, useGetTicketQuery, useUpdateTicketMutation } from '../api/api';
// import { useAppSelector } from '../store/hooks';

// export function TicketDetailPage() {
//   const { id = '' } = useParams();
//   const user = useAppSelector((s) => s.auth.user)!;
//   const isStaff = user.role !== 'customer';
//   const { data: t, isLoading, error } = useGetTicketQuery(id);
//   const [update, { isLoading: updating }] = useUpdateTicketMutation();
//   const [addMessage, { isLoading: sending }] = useAddMessageMutation();
//   const [reply, setReply] = useState('');

//   if (isLoading) return <p>Loading…</p>;
//   if (error || !t) {
//     const status = (error as { status?: number } | undefined)?.status;
//     return <p style={{ color: 'crimson' }}>{status === 403 ? 'This ticket is not yours.' : status === 404 ? 'Ticket not found.' : 'Failed to load ticket.'}</p>;
//   }

//   const send = async (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       await addMessage({ ticketId: t.id, body: reply }).unwrap();
//       setReply('');
//     } catch { /* ignore */ }
//   };

//   return (
//     <>
//       <Link to={isStaff ? '/queue' : '/tickets'}>← Back</Link>
//       <h2>{t.subject}</h2>
//       <p><small>{t.customer.email} · {new Date(t.createdAt).toLocaleString()}</small></p>

//       <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
//         <span>Status:</span>
//         {isStaff ? (
//           <select value={t.status} disabled={updating} onChange={(e) => update({ id: t.id, status: e.target.value })}>
//             {['open', 'in_progress', 'resolved', 'closed'].map((s) => <option key={s}>{s}</option>)}
//           </select>
//         ) : <strong>{t.status}</strong>}
//         <span>Priority:</span>
//         {isStaff ? (
//           <select value={t.priority} disabled={updating} onChange={(e) => update({ id: t.id, priority: e.target.value })}>
//             {['low', 'medium', 'high', 'urgent'].map((s) => <option key={s}>{s}</option>)}
//           </select>
//         ) : <strong>{t.priority}</strong>}
//       </div>

//       <p style={{ whiteSpace: 'pre-wrap', background: '#f6f6f6', padding: 12 }}>{t.body}</p>

//       <h3>Messages</h3>
//       {t.messages.length === 0 && <p>No replies yet.</p>}
//       {t.messages.map((m) => (
//         <div key={m.id} style={{ borderLeft: '3px solid #999', padding: '4px 12px', margin: '8px 0' }}>
//           <small>{m.author.email} ({m.author.role}) · {new Date(m.createdAt).toLocaleString()}</small>
//           <div style={{ whiteSpace: 'pre-wrap' }}>{m.body}</div>
//         </div>
//       ))}

//       {t.status !== 'closed' && (
//         <form onSubmit={send} style={{ display: 'grid', gap: 8, marginTop: 16 }}>
//           <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={3} placeholder="Write a reply" required />
//           <button disabled={sending}>Send reply</button>
//         </form>
//       )}
//     </>
//   );
// }

import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAddMessageMutation, useGetTicketQuery, useUpdateTicketMutation } from '../api/api';
import { Badge } from '../components/Badge';
import { apiError } from '../lib/apiError';
import { useAppSelector } from '../store/hooks';

export function TicketDetailPage() {
  const { id = '' } = useParams();
  const user = useAppSelector((s) => s.auth.user)!;
  const isStaff = user.role !== 'customer';

  const { data: t, isLoading, error } = useGetTicketQuery(id);
  const [update, { isLoading: updating }] = useUpdateTicketMutation();
  const [addMessage, { isLoading: sending }] = useAddMessageMutation();
  const [reply, setReply] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);

  if (isLoading) return <p className="text-sm text-gray-500">Loading…</p>;
  if (error || !t) {
    const status = (error as { status?: number } | undefined)?.status;
    const msg = status === 403 ? 'This ticket is not yours.' : status === 404 ? 'Ticket not found.' : 'Failed to load ticket.';
    return <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{msg}</p>;
  }

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setReplyError(null);
    try {
      await addMessage({ ticketId: t.id, body: reply }).unwrap();
      setReply('');
    } catch (err) {
      setReplyError(apiError(err, 'Could not send reply'));
    }
  };

  return (
    <div className="space-y-6">
      <Link to={isStaff ? '/queue' : '/tickets'} className="text-sm text-indigo-600 hover:underline">← Back</Link>

      <div className="card space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 className="text-xl font-semibold text-gray-900">{t.subject}</h2>
          <div className="flex gap-1.5"><Badge value={t.status} /><Badge value={t.priority} /></div>
        </div>
        <p className="text-xs text-gray-500">{t.customer.email} · {new Date(t.createdAt).toLocaleString()}</p>
        <p className="whitespace-pre-wrap rounded-md bg-gray-50 p-3 text-sm text-gray-800">{t.body}</p>

        {isStaff && (
          <div className="flex flex-wrap items-center gap-3 border-t border-gray-100 pt-3">
            <label className="text-sm text-gray-600">Status</label>
            <select className="input w-auto" value={t.status} disabled={updating} onChange={(e) => update({ id: t.id, status: e.target.value })}>
              {['open', 'in_progress', 'resolved', 'closed'].map((s) => <option key={s}>{s}</option>)}
            </select>
            <label className="text-sm text-gray-600">Priority</label>
            <select className="input w-auto" value={t.priority} disabled={updating} onChange={(e) => update({ id: t.id, priority: e.target.value })}>
              {['low', 'medium', 'high', 'urgent'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        )}
      </div>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-900">Messages</h3>
        {t.messages.length === 0 && <p className="text-sm text-gray-500">No replies yet.</p>}
        {t.messages.map((m) => {
          const staff = m.author.role !== 'customer';
          return (
            <div key={m.id} className={`rounded-lg border p-3 ${staff ? 'border-indigo-200 bg-indigo-50' : 'border-gray-200 bg-white'}`}>
              <p className="text-xs text-gray-500">
                {m.author.email} ({m.author.role}) · {new Date(m.createdAt).toLocaleString()}
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800">{m.body}</p>
            </div>
          );
        })}
      </section>

      {t.status !== 'closed' ? (
        <form onSubmit={send} className="card space-y-3">
          <textarea className="input" rows={3} placeholder="Write a reply" value={reply} onChange={(e) => setReply(e.target.value)} required />
          {replyError && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{replyError}</p>}
          <button className="btn" disabled={sending}>{sending ? 'Sending…' : 'Send reply'}</button>
        </form>
      ) : (
        <p className="text-sm text-gray-500">This ticket is closed.</p>
      )}
    </div>
  );
}
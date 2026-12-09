import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAddMessageMutation, useGetTicketQuery, useUpdateTicketMutation } from '../api/api';
import { useAppSelector } from '../store/hooks';

export function TicketDetailPage() {
  const { id = '' } = useParams();
  const user = useAppSelector((s) => s.auth.user)!;
  const isStaff = user.role !== 'customer';
  const { data: t, isLoading, error } = useGetTicketQuery(id);
  const [update, { isLoading: updating }] = useUpdateTicketMutation();
  const [addMessage, { isLoading: sending }] = useAddMessageMutation();
  const [reply, setReply] = useState('');

  if (isLoading) return <p>Loading…</p>;
  if (error || !t) {
    const status = (error as { status?: number } | undefined)?.status;
    return <p style={{ color: 'crimson' }}>{status === 403 ? 'This ticket is not yours.' : status === 404 ? 'Ticket not found.' : 'Failed to load ticket.'}</p>;
  }

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addMessage({ ticketId: t.id, body: reply }).unwrap();
      setReply('');
    } catch { /* ignore */ }
  };

  return (
    <>
      <Link to={isStaff ? '/queue' : '/tickets'}>← Back</Link>
      <h2>{t.subject}</h2>
      <p><small>{t.customer.email} · {new Date(t.createdAt).toLocaleString()}</small></p>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <span>Status:</span>
        {isStaff ? (
          <select value={t.status} disabled={updating} onChange={(e) => update({ id: t.id, status: e.target.value })}>
            {['open', 'in_progress', 'resolved', 'closed'].map((s) => <option key={s}>{s}</option>)}
          </select>
        ) : <strong>{t.status}</strong>}
        <span>Priority:</span>
        {isStaff ? (
          <select value={t.priority} disabled={updating} onChange={(e) => update({ id: t.id, priority: e.target.value })}>
            {['low', 'medium', 'high', 'urgent'].map((s) => <option key={s}>{s}</option>)}
          </select>
        ) : <strong>{t.priority}</strong>}
      </div>

      <p style={{ whiteSpace: 'pre-wrap', background: '#f6f6f6', padding: 12 }}>{t.body}</p>

      <h3>Messages</h3>
      {t.messages.length === 0 && <p>No replies yet.</p>}
      {t.messages.map((m) => (
        <div key={m.id} style={{ borderLeft: '3px solid #999', padding: '4px 12px', margin: '8px 0' }}>
          <small>{m.author.email} ({m.author.role}) · {new Date(m.createdAt).toLocaleString()}</small>
          <div style={{ whiteSpace: 'pre-wrap' }}>{m.body}</div>
        </div>
      ))}

      {t.status !== 'closed' && (
        <form onSubmit={send} style={{ display: 'grid', gap: 8, marginTop: 16 }}>
          <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={3} placeholder="Write a reply" required />
          <button disabled={sending}>Send reply</button>
        </form>
      )}
    </>
  );
}
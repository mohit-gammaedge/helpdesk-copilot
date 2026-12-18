// // // import { useState } from 'react';
// // // import { Link, useParams } from 'react-router-dom';
// // // import { useAddMessageMutation, useGetTicketQuery, useUpdateTicketMutation } from '../api/api';
// // // import { useAppSelector } from '../store/hooks';

// // // export function TicketDetailPage() {
// // //   const { id = '' } = useParams();
// // //   const user = useAppSelector((s) => s.auth.user)!;
// // //   const isStaff = user.role !== 'customer';
// // //   const { data: t, isLoading, error } = useGetTicketQuery(id);
// // //   const [update, { isLoading: updating }] = useUpdateTicketMutation();
// // //   const [addMessage, { isLoading: sending }] = useAddMessageMutation();
// // //   const [reply, setReply] = useState('');

// // //   if (isLoading) return <p>Loading…</p>;
// // //   if (error || !t) {
// // //     const status = (error as { status?: number } | undefined)?.status;
// // //     return <p style={{ color: 'crimson' }}>{status === 403 ? 'This ticket is not yours.' : status === 404 ? 'Ticket not found.' : 'Failed to load ticket.'}</p>;
// // //   }

// // //   const send = async (e: React.FormEvent) => {
// // //     e.preventDefault();
// // //     try {
// // //       await addMessage({ ticketId: t.id, body: reply }).unwrap();
// // //       setReply('');
// // //     } catch { /* ignore */ }
// // //   };

// // //   return (
// // //     <>
// // //       <Link to={isStaff ? '/queue' : '/tickets'}>← Back</Link>
// // //       <h2>{t.subject}</h2>
// // //       <p><small>{t.customer.email} · {new Date(t.createdAt).toLocaleString()}</small></p>

// // //       <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
// // //         <span>Status:</span>
// // //         {isStaff ? (
// // //           <select value={t.status} disabled={updating} onChange={(e) => update({ id: t.id, status: e.target.value })}>
// // //             {['open', 'in_progress', 'resolved', 'closed'].map((s) => <option key={s}>{s}</option>)}
// // //           </select>
// // //         ) : <strong>{t.status}</strong>}
// // //         <span>Priority:</span>
// // //         {isStaff ? (
// // //           <select value={t.priority} disabled={updating} onChange={(e) => update({ id: t.id, priority: e.target.value })}>
// // //             {['low', 'medium', 'high', 'urgent'].map((s) => <option key={s}>{s}</option>)}
// // //           </select>
// // //         ) : <strong>{t.priority}</strong>}
// // //       </div>

// // //       <p style={{ whiteSpace: 'pre-wrap', background: '#f6f6f6', padding: 12 }}>{t.body}</p>

// // //       <h3>Messages</h3>
// // //       {t.messages.length === 0 && <p>No replies yet.</p>}
// // //       {t.messages.map((m) => (
// // //         <div key={m.id} style={{ borderLeft: '3px solid #999', padding: '4px 12px', margin: '8px 0' }}>
// // //           <small>{m.author.email} ({m.author.role}) · {new Date(m.createdAt).toLocaleString()}</small>
// // //           <div style={{ whiteSpace: 'pre-wrap' }}>{m.body}</div>
// // //         </div>
// // //       ))}

// // //       {t.status !== 'closed' && (
// // //         <form onSubmit={send} style={{ display: 'grid', gap: 8, marginTop: 16 }}>
// // //           <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={3} placeholder="Write a reply" required />
// // //           <button disabled={sending}>Send reply</button>
// // //         </form>
// // //       )}
// // //     </>
// // //   );
// // // }

// // import { useState } from 'react';
// // import { Link, useParams } from 'react-router-dom';
// // import { useAddMessageMutation, useGetTicketQuery, useUpdateTicketMutation } from '../api/api';
// // import { Badge } from '../components/Badge';
// // import { apiError } from '../lib/apiError';
// // import { useAppSelector } from '../store/hooks';

// // export function TicketDetailPage() {
// //   const { id = '' } = useParams();
// //   const user = useAppSelector((s) => s.auth.user)!;
// //   const isStaff = user.role !== 'customer';

// //   const { data: t, isLoading, error } = useGetTicketQuery(id);
// //   const [update, { isLoading: updating }] = useUpdateTicketMutation();
// //   const [addMessage, { isLoading: sending }] = useAddMessageMutation();
// //   const [reply, setReply] = useState('');
// //   const [replyError, setReplyError] = useState<string | null>(null);

// //   if (isLoading) return <p className="text-sm text-gray-500">Loading…</p>;
// //   if (error || !t) {
// //     const status = (error as { status?: number } | undefined)?.status;
// //     const msg = status === 403 ? 'This ticket is not yours.' : status === 404 ? 'Ticket not found.' : 'Failed to load ticket.';
// //     return <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{msg}</p>;
// //   }

// //   const send = async (e: React.FormEvent) => {
// //     e.preventDefault();
// //     setReplyError(null);
// //     try {
// //       await addMessage({ ticketId: t.id, body: reply }).unwrap();
// //       setReply('');
// //     } catch (err) {
// //       setReplyError(apiError(err, 'Could not send reply'));
// //     }
// //   };

// //   return (
// //     <div className="space-y-6">
// //       <Link to={isStaff ? '/queue' : '/tickets'} className="text-sm text-indigo-600 hover:underline">← Back</Link>

// //       <div className="card space-y-3">
// //         <div className="flex flex-wrap items-start justify-between gap-2">
// //           <h2 className="text-xl font-semibold text-gray-900">{t.subject}</h2>
// //           <div className="flex gap-1.5"><Badge value={t.status} /><Badge value={t.priority} /></div>
// //         </div>
// //         <p className="text-xs text-gray-500">{t.customer.email} · {new Date(t.createdAt).toLocaleString()}</p>
// //         <p className="whitespace-pre-wrap rounded-md bg-gray-50 p-3 text-sm text-gray-800">{t.body}</p>

// //         {isStaff && (
// //           <div className="flex flex-wrap items-center gap-3 border-t border-gray-100 pt-3">
// //             <label className="text-sm text-gray-600">Status</label>
// //             <select className="input w-auto" value={t.status} disabled={updating} onChange={(e) => update({ id: t.id, status: e.target.value })}>
// //               {['open', 'in_progress', 'resolved', 'closed'].map((s) => <option key={s}>{s}</option>)}
// //             </select>
// //             <label className="text-sm text-gray-600">Priority</label>
// //             <select className="input w-auto" value={t.priority} disabled={updating} onChange={(e) => update({ id: t.id, priority: e.target.value })}>
// //               {['low', 'medium', 'high', 'urgent'].map((s) => <option key={s}>{s}</option>)}
// //             </select>
// //           </div>
// //         )}
// //       </div>

// //       <section className="space-y-3">
// //         <h3 className="text-lg font-semibold text-gray-900">Messages</h3>
// //         {t.messages.length === 0 && <p className="text-sm text-gray-500">No replies yet.</p>}
// //         {t.messages.map((m) => {
// //           const staff = m.author.role !== 'customer';
// //           return (
// //             <div key={m.id} className={`rounded-lg border p-3 ${staff ? 'border-indigo-200 bg-indigo-50' : 'border-gray-200 bg-white'}`}>
// //               <p className="text-xs text-gray-500">
// //                 {m.author.email} ({m.author.role}) · {new Date(m.createdAt).toLocaleString()}
// //               </p>
// //               <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800">{m.body}</p>
// //             </div>
// //           );
// //         })}
// //       </section>

// //       {t.status !== 'closed' ? (
// //         <form onSubmit={send} className="card space-y-3">
// //           <textarea className="input" rows={3} placeholder="Write a reply" value={reply} onChange={(e) => setReply(e.target.value)} required />
// //           {replyError && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{replyError}</p>}
// //           <button className="btn" disabled={sending}>{sending ? 'Sending…' : 'Send reply'}</button>
// //         </form>
// //       ) : (
// //         <p className="text-sm text-gray-500">This ticket is closed.</p>
// //       )}
// //     </div>
// //   );
// // }

// import { zodResolver } from '@hookform/resolvers/zod';
// import { ArrowLeft } from 'lucide-react';
// import { useState } from 'react';
// import { useForm } from 'react-hook-form';
// import toast from 'react-hot-toast';
// import { Link, useParams } from 'react-router-dom';
// import { z } from 'zod';
// import { useAddMessageMutation, useGetTicketQuery, useUpdateTicketMutation } from '../api/api';
// import { Avatar } from '../components/ui/Avatar';
// import { Badge } from '../components/ui/Badge';
// import { Field } from '../components/ui/Field';
// import { apiError } from '../lib/apiError';
// import { displayName, formatDateTime, labelize } from '../lib/format';
// import { useAppSelector } from '../store/hooks';

// const replySchema = z.object({
//   body: z.string().trim().min(1, 'Reply cannot be empty').max(5000, 'Reply must be 5000 characters or less'),
// });
// type ReplyValues = z.infer<typeof replySchema>;

// export function TicketDetailPage() {
//   const { id = '' } = useParams();
//   const user = useAppSelector((s) => s.auth.user)!;
//   const isStaff = user.role !== 'customer';

//   const { data: t, isLoading, error } = useGetTicketQuery(id);
//   const [update, { isLoading: updating }] = useUpdateTicketMutation();
//   const [addMessage, { isLoading: sending }] = useAddMessageMutation();
//   const [replyError, setReplyError] = useState<string | null>(null);

//   const {
//     register,
//     handleSubmit,
//     reset,
//     formState: { errors },
//   } = useForm<ReplyValues>({ resolver: zodResolver(replySchema), defaultValues: { body: '' }, mode: 'onTouched' });

//   if (isLoading) return <div className="card h-64 animate-pulse bg-gray-100" />;
//   if (error || !t) {
//     const status = (error as { status?: number } | undefined)?.status;
//     const msg = status === 403 ? 'You do not have access to this ticket.' : status === 404 ? 'Ticket not found.' : 'Failed to load ticket.';
//     return (
//       <div className="card p-10 text-center">
//         <p className="font-medium text-gray-900">{msg}</p>
//         <Link to="/tickets" className="mt-3 inline-block text-sm font-medium text-brand-500 hover:underline">Back to tickets</Link>
//       </div>
//     );
//   }

//   const change = async (patch: { status?: string; priority?: string }, okMsg: string) => {
//     try {
//       await update({ id: t.id, ...patch }).unwrap();
//       toast.success(okMsg);
//     } catch (e) {
//       toast.error(apiError(e, 'Could not update ticket'));
//     }
//   };

//   const onReply = async ({ body }: ReplyValues) => {
//     setReplyError(null);
//     try {
//       await addMessage({ ticketId: t.id, body }).unwrap();
//       reset();
//       toast.success('Reply sent');
//     } catch (e) {
//       setReplyError(apiError(e, 'Could not send reply'));
//     }
//   };

//   return (
//     <div className="space-y-6">
//       <Link to="/tickets" className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-brand-600">
//         <ArrowLeft size={16} /> Back to tickets
//       </Link>

//       <div className="grid gap-6 lg:grid-cols-3">
//         <div className="space-y-6 lg:col-span-2">
//           <section className="card p-6">
//             <h2 className="text-xl font-semibold text-gray-900 break-words">{t.subject}</h2>
//             <p className="mt-1 text-xs text-gray-500">#{t.id.slice(0, 8)} · {formatDateTime(t.createdAt)}</p>
//             <p className="mt-4 whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm leading-relaxed text-gray-800 break-words">{t.body}</p>
//           </section>

//           <section className="card p-6">
//             <h3 className="mb-4 font-semibold text-gray-900">Conversation ({t.messages.length})</h3>
//             {t.messages.length === 0 && <p className="text-sm text-gray-500">No replies yet.</p>}
//             <div className="space-y-4">
//               {t.messages.map((m) => {
//                 const name = displayName(m.author);
//                 return (
//                   <div key={m.id} className="flex gap-3">
//                     <Avatar name={name} size="sm" />
//                     <div className={`flex-1 rounded-xl p-3.5 ${m.author.role === 'customer' ? 'bg-gray-50' : 'bg-brand-50'}`}>
//                       <div className="flex flex-wrap items-center gap-2">
//                         <span className="text-sm font-medium text-gray-900">{name}</span>
//                         <Badge value={m.author.role} />
//                         <span className="text-xs text-gray-500">{formatDateTime(m.createdAt)}</span>
//                       </div>
//                       <p className="mt-1.5 whitespace-pre-wrap text-sm text-gray-800">{m.body}</p>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>

//             {t.status !== 'closed' ? (
//               <form onSubmit={handleSubmit(onReply)} noValidate className="mt-6 space-y-3 border-t border-gray-100 pt-5">
//                 <Field label="Your reply" error={errors.body?.message}>
//                   <textarea className="input" rows={3} placeholder="Write a reply…" aria-invalid={!!errors.body} {...register('body')} />
//                 </Field>
//                 {replyError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{replyError}</p>}
//                 <button className="btn" disabled={sending}>{sending ? 'Sending…' : 'Send reply'}</button>
//               </form>
//             ) : (
//               <p className="mt-6 border-t border-gray-100 pt-5 text-sm text-gray-500">This ticket is closed. No further replies can be added.</p>
//             )}
//           </section>
//         </div>

//         <aside className="card h-fit space-y-5 p-6">
//           <h3 className="font-semibold text-gray-900">Details</h3>

//           <div>
//             <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Status</p>
//             {isStaff ? (
//               <select className="input" aria-label="Status" value={t.status} disabled={updating} onChange={(e) => change({ status: e.target.value }, 'Status updated')}>
//                 {['open', 'in_progress', 'resolved', 'closed'].map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
//               </select>
//             ) : <Badge value={t.status} />}
//           </div>

//           <div>
//             <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Priority</p>
//             {isStaff ? (
//               <select className="input" aria-label="Priority" value={t.priority} disabled={updating} onChange={(e) => change({ priority: e.target.value }, 'Priority updated')}>
//                 {['low', 'medium', 'high', 'urgent'].map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
//               </select>
//             ) : <Badge value={t.priority} />}
//           </div>

//           <div>
//             <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Category</p>
//             <p className="text-sm text-gray-800">{t.category ? labelize(t.category) : 'Not categorised'}</p>
//           </div>

//           <div>
//             <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Customer</p>
//             <div className="flex items-center gap-3">
//               <Avatar name={displayName(t.customer)} size="sm" />
//               <div className="min-w-0">
//                 <p className="truncate text-sm font-medium text-gray-900">{displayName(t.customer)}</p>
//                 <p className="truncate text-xs text-gray-500">{t.customer.email}</p>
//               </div>
//             </div>
//           </div>
//         </aside>
//       </div>
//     </div>
//   );
// }

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { z } from 'zod';
import { useAddMessageMutation, useGetTicketQuery, useRetriageTicketMutation, useUpdateTicketMutation } from '../api/api';
import { AiAnalysisCard } from '../components/AiAnalysisCard';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Field } from '../components/ui/Field';
import { apiError } from '../lib/apiError';
import { displayName, formatDateTime, labelize } from '../lib/format';
import { useAppSelector } from '../store/hooks';

const replySchema = z.object({
  body: z.string().trim().min(1, 'Reply cannot be empty').max(5000, 'Reply must be 5000 characters or less'),
});
type ReplyValues = z.infer<typeof replySchema>;

const STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const CATEGORIES = ['billing', 'technical', 'account', 'feature_request', 'other'];

export function TicketDetailPage() {
  const { id = '' } = useParams();
  const user = useAppSelector((s) => s.auth.user)!;
  const isStaff = user.role !== 'customer';

  const [pollMs, setPollMs] = useState(0);
  const [slow, setSlow] = useState(false);
  const { data: t, isLoading, error } = useGetTicketQuery(id, { pollingInterval: pollMs });
  const [update, { isLoading: updating }] = useUpdateTicketMutation();
  const [addMessage, { isLoading: sending }] = useAddMessageMutation();
  const [retriage, { isLoading: retrying }] = useRetriageTicketMutation();
  const [replyError, setReplyError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReplyValues>({ resolver: zodResolver(replySchema), defaultValues: { body: '' }, mode: 'onTouched' });

  // AI triage pending hai toh har 3 sec par refresh. Done hote hi ruk jata hai, aur 2 min baad bhi ruk jata hai
  const triagePending = t?.triageStatus === 'pending';
  useEffect(() => {
    if (!triagePending || !isStaff) {
      setPollMs(0);
      setSlow(false);
      return;
    }
    setPollMs(3000);
    const timer = setTimeout(() => {
      setPollMs(0);
      setSlow(true);
    }, 120_000);
    return () => clearTimeout(timer);
  }, [triagePending, isStaff]);

  if (isLoading) return <div className="card h-64 animate-pulse bg-gray-100" />;
  if (error || !t) {
    const status = (error as { status?: number } | undefined)?.status;
    const msg = status === 403 ? 'You do not have access to this ticket.' : status === 404 ? 'Ticket not found.' : 'Failed to load ticket.';
    return (
      <div className="card p-10 text-center">
        <p className="font-medium text-gray-900">{msg}</p>
        <Link to="/tickets" className="mt-3 inline-block text-sm font-medium text-brand-500 hover:underline">Back to tickets</Link>
      </div>
    );
  }

  const change = async (patch: { status?: string; priority?: string; category?: string | null }, okMsg: string) => {
    try {
      await update({ id: t.id, ...patch }).unwrap();
      toast.success(okMsg);
    } catch (e) {
      toast.error(apiError(e, 'Could not update ticket'));
    }
  };

  const onRetry = async () => {
    try {
      await retriage(t.id).unwrap();
      toast.success('Triage queued');
    } catch (e) {
      toast.error(apiError(e, 'Could not retry triage'));
    }
  };

  const onReply = async ({ body }: ReplyValues) => {
    setReplyError(null);
    try {
      await addMessage({ ticketId: t.id, body }).unwrap();
      reset();
      toast.success('Reply sent');
    } catch (e) {
      setReplyError(apiError(e, 'Could not send reply'));
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/tickets" className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-brand-600">
        <ArrowLeft size={16} /> Back to tickets
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-6">
            <h2 className="text-xl font-semibold text-gray-900 wrap-anywhere">{t.subject}</h2>
            <p className="mt-1 text-xs text-gray-500">#{t.id.slice(0, 8)} · {formatDateTime(t.createdAt)}</p>
            <p className="mt-4 whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm leading-relaxed text-gray-800 wrap-anywhere">{t.body}</p>
          </section>

          {isStaff && <AiAnalysisCard ticket={t} slow={slow} retrying={retrying} onRetry={onRetry} />}

          <section className="card p-6">
            <h3 className="mb-4 font-semibold text-gray-900">Conversation ({t.messages.length})</h3>
            {t.messages.length === 0 && <p className="text-sm text-gray-500">No replies yet.</p>}
            <div className="space-y-4">
              {t.messages.map((m) => {
                const name = displayName(m.author);
                return (
                  <div key={m.id} className="flex gap-3">
                    <Avatar name={name} size="sm" />
                    <div className={`flex-1 rounded-xl p-3.5 ${m.author.role === 'customer' ? 'bg-gray-50' : 'bg-brand-50'}`}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">{name}</span>
                        <Badge value={m.author.role} />
                        <span className="text-xs text-gray-500">{formatDateTime(m.createdAt)}</span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-sm text-gray-800">{m.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {t.status !== 'closed' ? (
              <form onSubmit={handleSubmit(onReply)} noValidate className="mt-6 space-y-3 border-t border-gray-100 pt-5">
                <Field label="Your reply" error={errors.body?.message}>
                  <textarea className="input" rows={3} placeholder="Write a reply…" aria-invalid={!!errors.body} {...register('body')} />
                </Field>
                {replyError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{replyError}</p>}
                <button className="btn" disabled={sending}>{sending ? 'Sending…' : 'Send reply'}</button>
              </form>
            ) : (
              <p className="mt-6 border-t border-gray-100 pt-5 text-sm text-gray-500">This ticket is closed. No further replies can be added.</p>
            )}
          </section>
        </div>

        <aside className="card h-fit space-y-5 p-6">
          <h3 className="font-semibold text-gray-900">Details</h3>

          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Status</p>
            {isStaff ? (
              <select className="input" aria-label="Status" value={t.status} disabled={updating} onChange={(e) => change({ status: e.target.value }, 'Status updated')}>
                {STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
              </select>
            ) : <Badge value={t.status} />}
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Priority</p>
            {isStaff ? (
              <select className="input" aria-label="Priority" value={t.priority} disabled={updating} onChange={(e) => change({ priority: e.target.value }, 'Priority updated')}>
                {PRIORITIES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
              </select>
            ) : <Badge value={t.priority} />}
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Category</p>
            {isStaff ? (
              <select className="input" aria-label="Category" value={t.category ?? ''} disabled={updating} onChange={(e) => change({ category: e.target.value || null }, 'Category updated')}>
                <option value="">Not categorised</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{labelize(c)}</option>)}
              </select>
            ) : (
              <p className="text-sm text-gray-800">{t.category ? labelize(t.category) : 'Not categorised'}</p>
            )}
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Customer</p>
            <div className="flex items-center gap-3">
              <Avatar name={displayName(t.customer)} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-900">{displayName(t.customer)}</p>
                <p className="truncate text-xs text-gray-500">{t.customer.email}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
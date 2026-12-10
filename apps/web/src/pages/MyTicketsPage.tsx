// import { useState } from 'react';
// import { useCreateTicketMutation } from '../api/api';
// import { TicketList } from '../components/TicketList';

// export function MyTicketsPage() {
//   const [subject, setSubject] = useState('');
//   const [body, setBody] = useState('');
//   const [create, { isLoading, isError }] = useCreateTicketMutation();

//   const submit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       await create({ subject, body }).unwrap(); // invalidatesTags se list apne aap refresh
//       setSubject('');
//       setBody('');
//     } catch { /* isError dikhayega */ }
//   };

//   return (
//     <>
//       <form onSubmit={submit} style={{ display: 'grid', gap: 8, marginBottom: 24 }}>
//         <h3>New ticket</h3>
//         <input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} required minLength={3} />
//         <textarea placeholder="Describe your problem" value={body} onChange={(e) => setBody(e.target.value)} required rows={4} />
//         <button disabled={isLoading}>Submit ticket</button>
//         {isError && <p style={{ color: 'crimson' }}>Could not create ticket</p>}
//       </form>
//       <h3>My tickets</h3>
//       <TicketList filters={{}} />
//     </>
//   );
// }

import { useState } from 'react';
import { useCreateTicketMutation } from '../api/api';
import { TicketList } from '../components/TicketList';
import { apiError } from '../lib/apiError';

export function MyTicketsPage() {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [create, { isLoading }] = useCreateTicketMutation();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await create({ subject, body }).unwrap(); // invalidatesTags se list apne aap refresh
      setSubject('');
      setBody('');
    } catch (err) {
      setError(apiError(err, 'Could not create ticket'));
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={submit} className="card space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">New ticket</h2>
        <input className="input" placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} required minLength={3} />
        <textarea className="input" rows={4} placeholder="Describe your problem" value={body} onChange={(e) => setBody(e.target.value)} required />
        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button className="btn" disabled={isLoading}>{isLoading ? 'Submitting…' : 'Submit ticket'}</button>
      </form>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-gray-900">My tickets</h2>
        <TicketList filters={{}} />
      </section>
    </div>
  );
}
import { useState } from 'react';
import { useCreateTicketMutation } from '../api/api';
import { TicketList } from '../components/TicketList';

export function MyTicketsPage() {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [create, { isLoading, isError }] = useCreateTicketMutation();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await create({ subject, body }).unwrap(); // invalidatesTags se list apne aap refresh
      setSubject('');
      setBody('');
    } catch { /* isError dikhayega */ }
  };

  return (
    <>
      <form onSubmit={submit} style={{ display: 'grid', gap: 8, marginBottom: 24 }}>
        <h3>New ticket</h3>
        <input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} required minLength={3} />
        <textarea placeholder="Describe your problem" value={body} onChange={(e) => setBody(e.target.value)} required rows={4} />
        <button disabled={isLoading}>Submit ticket</button>
        {isError && <p style={{ color: 'crimson' }}>Could not create ticket</p>}
      </form>
      <h3>My tickets</h3>
      <TicketList filters={{}} />
    </>
  );
}
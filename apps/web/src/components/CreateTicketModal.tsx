import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { useCreateTicketMutation } from '../api/api';
import { apiError } from '../lib/apiError';
import { Field } from './ui/Field';
import { Modal } from './ui/Modal';

const schema = z.object({
  subject: z.string().trim().min(1, 'Subject is required').min(5, 'Subject must be at least 5 characters').max(120, 'Subject must be 120 characters or less'),
  body: z.string().trim().min(1, 'Description is required').min(10, 'Please describe your issue in at least 10 characters').max(5000, 'Description must be 5000 characters or less'),
});
type FormValues = z.infer<typeof schema>;

export function CreateTicketModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [create, { isLoading }] = useCreateTicketMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { subject: '', body: '' },
    mode: 'onTouched',
  });

  const close = () => {
    reset();
    setServerError(null);
    onClose();
  };

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      await create(values).unwrap(); // invalidatesTags se list + stats apne aap refresh
      toast.success('Ticket created successfully');
      close();
    } catch (err) {
      setServerError(apiError(err, 'Could not create ticket. Please try again.'));
    }
  };

  return (
    <Modal open={open} onClose={close} title="Add new ticket" description="Tell us what's wrong and our team will get back to you.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label="Subject" error={errors.subject?.message}>
          <input className="input" placeholder="e.g. Refund not received" aria-invalid={!!errors.subject} {...register('subject')} />
        </Field>
        <Field label="Description" error={errors.body?.message} hint={`${watch('body').length}/5000`}>
          <textarea className="input" rows={5} placeholder="Describe your problem in detail" aria-invalid={!!errors.body} {...register('body')} />
        </Field>

        {serverError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={close}>Cancel</button>
          <button className="btn" disabled={isLoading}>{isLoading ? 'Submitting…' : 'Submit ticket'}</button>
        </div>
      </form>
    </Modal>
  );
}
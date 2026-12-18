import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { useCreateKbArticleMutation, useGetKbArticleQuery, useUpdateKbArticleMutation } from '../api/api';
import { apiError } from '../lib/apiError';
import type { KbArticleDetail } from '../types';
import { Badge } from './ui/Badge';
import { Field } from './ui/Field';
import { Modal } from './ui/Modal';

export type EditorState = { mode: 'create' } | { mode: 'edit' | 'view'; id: string } | null;

// Server ke KbArticleInputSchema jaise hi rules
const schema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title must be 200 characters or less'),
  content: z
    .string()
    .trim()
    .min(1, 'Content is required')
    .min(20, 'Content must be at least 20 characters')
    .max(50000, 'Content must be 50000 characters or less'),
});
type FormValues = z.infer<typeof schema>;

function KbForm({ article, onDone }: { article?: KbArticleDetail; onDone: () => void }) {
  const [create, { isLoading: creating }] = useCreateKbArticleMutation();
  const [update, { isLoading: updating }] = useUpdateKbArticleMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: article?.title ?? '', content: article?.content ?? '' },
    mode: 'onTouched',
  });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      if (article) await update({ id: article.id, ...values }).unwrap();
      else await create(values).unwrap();
      toast.success(article ? 'Article updated. Re-indexing in the background.' : 'Article created. Indexing in the background.');
      onDone();
    } catch (e) {
      setServerError(apiError(e, 'Could not save the article. Please try again.'));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Field label="Title" error={errors.title?.message}>
        <input className="input" placeholder="e.g. How to reset your password" aria-invalid={!!errors.title} {...register('title')} />
      </Field>
      <Field label="Content" error={errors.content?.message} hint={`${watch('content').length}/50000`}>
        <textarea className="input" rows={12} placeholder="Write the article. Separate paragraphs with a blank line." aria-invalid={!!errors.content} {...register('content')} />
      </Field>

      {serverError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</p>}

      <div className="flex justify-end gap-3">
        <button type="button" className="btn-secondary" onClick={onDone}>Cancel</button>
        <button className="btn" disabled={creating || updating}>
          {creating || updating ? 'Saving…' : article ? 'Save changes' : 'Create article'}
        </button>
      </div>
    </form>
  );
}

export function KbArticleModal({ editor, onClose }: { editor: EditorState; onClose: () => void }) {
  const id = editor && editor.mode !== 'create' ? editor.id : undefined;
  // Edit karte waqt hamesha fresh content chahiye
  const { data: article, isError } = useGetKbArticleQuery(id ?? '', { skip: !id, refetchOnMountOrArgChange: true });

  const title = editor?.mode === 'create' ? 'Add article' : editor?.mode === 'edit' ? 'Edit article' : 'Article';
  const description =
    editor?.mode === 'view' ? undefined : 'Saving re-indexes the article so the AI can find it. This takes a few seconds.';

  return (
    <Modal open={!!editor} onClose={onClose} title={title} description={description} widthClass="max-w-2xl">
      {editor?.mode === 'create' && <KbForm onDone={onClose} />}

      {id && !article && (
        isError ? (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">Could not load this article.</p>
        ) : (
          <div className="space-y-3">
            <div className="h-10 animate-pulse rounded bg-gray-100" />
            <div className="h-48 animate-pulse rounded bg-gray-100" />
          </div>
        )
      )}

      {id && article && editor?.mode === 'edit' && <KbForm key={article.id} article={article} onDone={onClose} />}

      {id && article && editor?.mode === 'view' && (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-lg font-semibold text-gray-900">{article.title}</h4>
            <Badge value={article.embedStatus} />
          </div>
          <p className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm leading-relaxed text-gray-800">
            {article.content}
          </p>
          <div className="flex justify-end">
            <button className="btn-secondary" onClick={onClose}>Close</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
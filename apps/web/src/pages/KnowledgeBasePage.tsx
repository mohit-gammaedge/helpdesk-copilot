import { BookOpen, Eye, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useDeleteKbArticleMutation, useListKbArticlesQuery, useReembedKbArticleMutation } from '../api/api';
import { KbArticleModal, type EditorState } from '../components/KbArticleModal';
import { Badge } from '../components/ui/Badge';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PageHeader } from '../components/ui/PageHeader';
import { apiError } from '../lib/apiError';
import { formatDate } from '../lib/format';
import { useAppSelector } from '../store/hooks';
import type { KbArticleSummary } from '../types';

const STALE_MS = 2 * 60 * 1000; // pending itni der se ho toh shayad worker band hai
const COLS = 5;

export function KnowledgeBasePage() {
  const isAdmin = useAppSelector((s) => s.auth.user?.role === 'admin');
  const [editor, setEditor] = useState<EditorState>(null);
  const [toDelete, setToDelete] = useState<KbArticleSummary | null>(null);

  // Koi article pending ho toh list har 4 sec par refresh, sab ready hote hi band
  const [poll, setPoll] = useState(0);
  const { data, isLoading, isError, refetch } = useListKbArticlesQuery(undefined, {
    pollingInterval: poll,
    skipPollingIfUnfocused: true,
  });
  const anyPending = data?.some((a) => a.embedStatus === 'pending') ?? false;
  useEffect(() => setPoll(anyPending ? 4000 : 0), [anyPending]);

  const [del, { isLoading: deleting }] = useDeleteKbArticleMutation();
  const [reembed, { isLoading: reembedding }] = useReembedKbArticleMutation();

  const onDelete = async () => {
    if (!toDelete) return;
    try {
      await del(toDelete.id).unwrap();
      toast.success('Article deleted');
      setToDelete(null);
    } catch (e) {
      toast.error(apiError(e, 'Could not delete the article'));
    }
  };

  const onReembed = async (a: KbArticleSummary) => {
    try {
      await reembed(a.id).unwrap();
      toast.success('Re-indexing started');
    } catch (e) {
      toast.error(apiError(e, 'Could not start re-indexing'));
    }
  };

  return (
    <>
      <PageHeader
        title="Knowledge base"
        subtitle="Articles the AI uses to answer tickets. Saving an article re-indexes it automatically."
        actions={
          isAdmin && (
            <button className="btn" onClick={() => setEditor({ mode: 'create' })}>
              <Plus size={18} /> Add article
            </button>
          )
        }
      />

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-3">Article</th>
                <th className="px-5 py-3">Index status</th>
                <th className="px-5 py-3">Chunks</th>
                <th className="px-5 py-3">Updated</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading &&
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-100 wrap-anywhere">
                    {Array.from({ length: COLS }).map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 animate-pulse rounded bg-gray-100" /></td>
                    ))}
                  </tr>
                ))}

              {isError && (
                <tr>
                  <td colSpan={COLS} className="px-5 py-10 text-center text-sm text-red-600">
                    Failed to load articles.{' '}
                    <button className="font-medium underline" onClick={() => refetch()}>Retry</button>
                  </td>
                </tr>
              )}

              {data?.length === 0 && (
                <tr>
                  <td colSpan={COLS} className="px-5 py-14 text-center">
                    <BookOpen className="mx-auto text-gray-300" size={40} />
                    <p className="mt-3 font-medium text-gray-900">No articles yet</p>
                    <p className="mt-1 text-sm text-gray-500">
                      {isAdmin ? 'Add your first article to give the AI something to answer from.' : 'An admin can add articles here.'}
                    </p>
                  </td>
                </tr>
              )}

              {data?.map((a) => {
                const stale = a.embedStatus === 'pending' && Date.now() - new Date(a.updatedAt).getTime() > STALE_MS;
                return (
                  <tr key={a.id} className="border-b border-gray-100">
                    <td className="px-5 py-4">
                      <button
                        className="text-left font-medium text-gray-900 hover:text-brand-600"
                        onClick={() => setEditor({ mode: isAdmin ? 'edit' : 'view', id: a.id })}
                      >
                        {a.title}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <Badge value={a.embedStatus} />
                      {stale && <p className="mt-1 text-xs text-amber-600">Worker may be offline</p>}
                    </td>
                    <td className="px-5 py-4 text-gray-600">{a._count.chunks}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">{formatDate(a.updatedAt)}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        {isAdmin ? (
                          <>
                            {(a.embedStatus === 'failed' || stale) && (
                              <button className="btn-secondary px-2.5 py-1.5" title="Re-index" disabled={reembedding} onClick={() => onReembed(a)}>
                                <RefreshCw size={16} /> Re-embed
                              </button>
                            )}
                            <button className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700" title="Edit" aria-label="Edit" onClick={() => setEditor({ mode: 'edit', id: a.id })}>
                              <Pencil size={16} />
                            </button>
                            <button className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600" title="Delete" aria-label="Delete" onClick={() => setToDelete(a)}>
                              <Trash2 size={16} />
                            </button>
                          </>
                        ) : (
                          <button className="btn-secondary px-2.5 py-1.5" onClick={() => setEditor({ mode: 'view', id: a.id })}>
                            <Eye size={16} /> View
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <KbArticleModal editor={editor} onClose={() => setEditor(null)} />

      <ConfirmDialog
        open={!!toDelete}
        icon={Trash2}
        title="Delete article"
        message={`Delete "${toDelete?.title ?? ''}"? It will be removed from AI search. This cannot be undone.`}
        confirmLabel="Yes, delete"
        loading={deleting}
        onConfirm={onDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
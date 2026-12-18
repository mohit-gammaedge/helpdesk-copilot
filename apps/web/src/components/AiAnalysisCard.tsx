import { RefreshCw, Sparkles, TriangleAlert } from 'lucide-react';
import { labelize } from '../lib/format';
import type { TicketDetail } from '../types';
import { AiTag } from './ui/AiTag';
import { Badge } from './ui/Badge';

type Props = { ticket: TicketDetail; slow: boolean; retrying: boolean; onRetry: () => void };

export function AiAnalysisCard({ ticket: t, slow, retrying, onRetry }: Props) {
  // Label tab tak jab tak value AI ki hai: agent override kare toh hat jata hai
  const catIsAi = !!t.aiCategory && t.category === t.aiCategory;
  const priIsAi = !!t.aiPriority && t.priority === t.aiPriority;

  return (
    <section className="card p-6">
      <h3 className="mb-4 flex items-center gap-2 font-semibold text-gray-900">
        <Sparkles size={18} className="text-violet-500" /> AI analysis
      </h3>

      {t.triageStatus === 'pending' && (
        <div className="space-y-2">
          <div className="h-4 w-3/4 animate-pulse rounded bg-gray-100" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" />
          <p className="pt-1 text-sm text-gray-500">
            {slow
              ? 'This is taking longer than usual. The AI worker may be busy or offline. Refresh the page in a moment.'
              : 'AI is analysing this ticket. This usually takes a few seconds.'}
          </p>
        </div>
      )}

      {t.triageStatus === 'triage_failed' && (
        <div className="flex items-start gap-3 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">AI triage failed</p>
            <p className="mt-0.5">This ticket was not analysed. You can set the category and priority manually, or try again.</p>
            <button className="btn-secondary mt-3" onClick={onRetry} disabled={retrying}>
              <RefreshCw size={16} /> {retrying ? 'Retrying…' : 'Retry triage'}
            </button>
          </div>
        </div>
      )}

      {t.triageStatus === 'done' && (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-gray-800">{t.aiSummary}</p>

          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">Sentiment</p>
              {t.aiSentiment && <Badge value={t.aiSentiment} />}
            </div>
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">Category</p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-gray-800">{t.category ? labelize(t.category) : 'Not set'}</span>
                {catIsAi ? (
                  <AiTag />
                ) : (
                  t.aiCategory && <span className="text-xs text-gray-500">(AI suggested {labelize(t.aiCategory)})</span>
                )}
              </div>
            </div>
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">Priority</p>
              <div className="flex flex-wrap items-center gap-2">
                <Badge value={t.priority} />
                {priIsAi ? (
                  <AiTag />
                ) : (
                  t.aiPriority && <span className="text-xs text-gray-500">(AI suggested {labelize(t.aiPriority)})</span>
                )}
              </div>
            </div>
          </div>

          <p className="text-xs text-gray-500">
            AI output is only a suggestion. Agents can override the category and priority, and nothing is sent automatically.
          </p>
        </div>
      )}
    </section>
  );
}
import { Sparkles } from 'lucide-react';

export function AiTag() {
  return (
    <span
      title="Suggested by AI. Agents can override it."
      className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700 ring-1 ring-inset ring-violet-600/20"
    >
      <Sparkles size={12} /> AI-generated
    </span>
  );
}
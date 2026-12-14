import { ArrowRight } from 'lucide-react';

interface PhaseNoticeCardProps {
  title: string;
  targetPhase: string;
  summary: string;
  requirements: string[];
  actionLabel?: string;
  onAction?: () => void;
}

export function PhaseNoticeCard({
  title,
  targetPhase,
  summary,
  requirements,
  actionLabel,
  onAction,
}: PhaseNoticeCardProps) {
  return (
    <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-medium text-slate-500">
          Fondasi Fase 1 · Dijadwalkan untuk {targetPhase}
        </p>
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">{summary}</p>
      </div>

      <ul className="space-y-2 pt-2 border-t border-slate-200 text-sm text-slate-700">
        {requirements.map((req) => (
          <li key={req} className="flex items-start gap-2.5">
            <span className="text-slate-400 select-none" aria-hidden="true">
              -
            </span>
            <span>{req}</span>
          </li>
        ))}
      </ul>

      {actionLabel && onAction && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}

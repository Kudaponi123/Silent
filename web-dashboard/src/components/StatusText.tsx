import { AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';

interface StatusTextProps {
  tone: 'success' | 'warning' | 'error' | 'neutral';
  label: string;
}

export function StatusText({ tone, label }: StatusTextProps) {
  const config = {
    success: {
      icon: CheckCircle2,
      textClass: 'text-emerald-700',
    },
    warning: {
      icon: AlertTriangle,
      textClass: 'text-amber-700',
    },
    error: {
      icon: XCircle,
      textClass: 'text-red-700',
    },
    neutral: {
      icon: Clock,
      textClass: 'text-slate-600',
    },
  }[tone];

  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${config.textClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span className="whitespace-nowrap">{label}</span>
    </span>
  );
}

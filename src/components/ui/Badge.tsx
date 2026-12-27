import React from 'react';

type BadgeTone = 'neutral' | 'indigo' | 'emerald' | 'amber' | 'rose';

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-zinc-100 text-zinc-950 border-zinc-950',
  indigo: 'bg-violet-300 text-zinc-950 border-zinc-950',
  emerald: 'bg-emerald-300 text-zinc-950 border-zinc-950',
  amber: 'bg-yellow-300 text-zinc-950 border-zinc-950',
  rose: 'bg-rose-300 text-zinc-950 border-zinc-950',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  tone = 'neutral',
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm border-2 px-2 py-0.5 text-xs font-bold whitespace-nowrap shadow-[2px_2px_0px_#09090b] ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
};

import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="rounded-md border-2 border-dashed border-zinc-950 bg-white p-8 text-center flex flex-col items-center justify-center shadow-[4px_4px_0px_#09090b]">
      <div className="h-12 w-12 rounded-md border-2 border-zinc-950 bg-yellow-300 text-zinc-950 shadow-[2px_2px_0px_#09090b] flex items-center justify-center mb-3">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-sm font-extrabold text-zinc-950 uppercase tracking-wide">{title}</h3>
      <p className="mt-1 text-sm text-zinc-700 max-w-sm">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

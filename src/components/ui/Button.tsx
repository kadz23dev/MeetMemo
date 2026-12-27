import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-yellow-300 text-zinc-950 hover:bg-yellow-400 border-2 border-zinc-950 shadow-[3px_3px_0px_#09090b] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#09090b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#09090b]',
  secondary:
    'bg-white text-zinc-950 hover:bg-zinc-100 border-2 border-zinc-950 shadow-[3px_3px_0px_#09090b] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#09090b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#09090b]',
  ghost:
    'bg-transparent text-zinc-900 hover:bg-zinc-200/70 border-2 border-transparent hover:border-zinc-950',
  danger:
    'bg-rose-400 text-zinc-950 hover:bg-rose-500 border-2 border-zinc-950 shadow-[3px_3px_0px_#09090b] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#09090b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#09090b]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3 py-1.5 text-xs gap-1.5',
  md: 'min-h-10 px-4 py-2 text-sm gap-2',
  lg: 'min-h-11 px-5 py-2.5 text-sm gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...rest
}) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-md font-bold tracking-tight transition-all duration-100 disabled:opacity-50 disabled:pointer-events-none ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

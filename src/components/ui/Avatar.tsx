import React from 'react';
import { getInitials } from '../../utils/validators';

interface AvatarProps {
  name: string;
  photoUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizeMap = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-20 w-20 text-xl',
};

const palette = [
  'bg-yellow-300 text-zinc-950',
  'bg-violet-300 text-zinc-950',
  'bg-sky-300 text-zinc-950',
  'bg-emerald-300 text-zinc-950',
  'bg-rose-300 text-zinc-950',
];

function pickColor(name: string): string {
  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }
  return palette[sum % palette.length];
}

export const Avatar: React.FC<AvatarProps> = ({ name, photoUrl, size = 'md' }) => {
  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name}
        className={`${sizeMap[size]} rounded-md object-cover border-2 border-zinc-950 shadow-[2px_2px_0px_#09090b] shrink-0 bg-white`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeMap[size]} ${pickColor(name)} rounded-md border-2 border-zinc-950 shadow-[2px_2px_0px_#09090b] font-extrabold flex items-center justify-center shrink-0 select-none`}
    >
      {getInitials(name)}
    </div>
  );
};

import React from 'react';
import { AtSign, Briefcase, Camera, Code2, ExternalLink, Globe } from 'lucide-react';
import type { SocialLink, SocialPlatform } from '../../types/meetmemo';
import { isSafeExternalUrl } from '../../utils/validators';

const platformMeta: Record<SocialPlatform, { label: string; icon: React.ElementType }> = {
  linkedin: { label: 'LinkedIn', icon: Briefcase },
  github: { label: 'GitHub', icon: Code2 },
  instagram: { label: 'Instagram', icon: Camera },
  x: { label: 'X', icon: AtSign },
  website: { label: 'Website', icon: Globe },
};

interface SocialLinksBarProps {
  links: SocialLink[];
  compact?: boolean;
}

export const SocialLinksBar: React.FC<SocialLinksBarProps> = ({ links, compact = false }) => {
  const validLinks = links.filter((l) => isSafeExternalUrl(l.url));
  if (validLinks.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {validLinks.map((link) => {
        const meta = platformMeta[link.platform];
        const Icon = meta.icon;
        return (
          <a
            key={`${link.platform}-${link.url}`}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className={`inline-flex items-center gap-1.5 rounded-sm border-2 border-zinc-950 bg-white text-zinc-950 font-bold hover:bg-yellow-300 shadow-[2px_2px_0px_#09090b] transition-colors ${
              compact ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-xs'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{meta.label}</span>
            {!compact && <ExternalLink className="h-3 w-3" aria-hidden="true" />}
          </a>
        );
      })}
    </div>
  );
};

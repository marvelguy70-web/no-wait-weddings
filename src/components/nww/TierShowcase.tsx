import { useEffect, useState } from 'react';
import { formatUsd, getCachedTiers } from '@/lib/nwwConfig';

const TIER_IMAGES: Record<string, string> = {
  base: '/assets/tier-base.jpg',
  planner: '/assets/ai-sitcom.jpg',
  top: '/assets/tier-top.jpg',
};

const TierShowcase = () => {
  const [tiers, setTiers] = useState<{
    tierKey: string;
    label: string;
    price: number;
    isAddon: boolean;
    tagline: string;
    includes: string[];
    leadTime: string;
  }[]>([]);

  useEffect(() => {
    getCachedTiers().then(setTiers);
  }, []);

  if (!tiers.length) {
    return (
      <div className="py-12 text-center text-muted-foreground text-sm">
        The studio ledger is syncing — refresh to see live package pricing.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-stretch justify-center gap-4 px-6 pb-10 pb-16">
      {tiers.map((t, i) => {
        const image = TIER_IMAGES[t.tierKey] ?? '/assets/hero-couple.jpg';
        return (
          <div
            key={t.tierKey}
            className="enter-late relative overflow-hidden rounded-md border-1 border-border bg-card shadow-lg"
            style={{ animationDelay: `${0.1 + i * 0.16}s` }}
          >
            <div className="relative h-56 overflow-hidden">
              <img
                alt={`${t.label} production photo`}
                className="absolute inset-0 object-cover"
                src={image}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card via-card/60 to-background/0" />
              <div className="absolute inset-x-0 bottom-0 pt-12 pb-4 grid gap-2">
                <div className="text-xs uppercase tracking-widest text-primary">
                  {t.isAddon ? 'Add-on' : 'Wedding package'}
                </div>
                <div className="font-display text-3xl font-semibold text-foreground leading-none">
                  {formatUsd(t.price)}
                  <span className="text-sm text-muted-foreground pl-2">
                    {t.isAddon ? 'added to any package' : 'per wedding day'}
                  </span>
                </div>
                <div className="font-display text-lg text-primary">
                  {t.label}
                </div>
              </div>
            </div>
            <div className="grid gap-2 p-5">
              <div className="text-sm text-muted-foreground">
                {t.tagline}
              </div>
              <div className="grid gap-1.5">
                {t.includes.map((line) => (
                  <div key={line} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className="text-primary text-xs">◆</span>
                    <span>{line}</span>
                  </div>
                ))}
              </div>
              <div className="text-sm text-muted-foreground border-t-1 border-border pt-4">
                {t.leadTime}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TierShowcase;

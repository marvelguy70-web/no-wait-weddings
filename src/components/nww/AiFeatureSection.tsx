import { useEffect, useState } from 'react';
import { getCachedTiers } from '@/lib/nwwConfig';

const AI_FEATURES: { key: string; title: string; blurb: string }[] = [
  {
    key: 'ai',
    title: 'AI acceleration',
    blurb: 'Rough cut to finished post the same day you walk out of the venue. Vertical cuts for TikTok and Reels, horizontal cuts for YouTube, all cinema-graded before sunset.',
  },
  {
    key: 'sitcom',
    title: 'Your wedding as an AI series',
    blurb: 'Pick any sitcom or TV-show theme and we rebuild your ceremony inside it — laugh-track pacing, cold-open titles, theme song, the whole season of your wedding.',
  },
  {
    key: 'cgi',
    title: 'AI CGI clips on request',
    blurb: 'Ask for a CGI sequence and we cut it that day: set extensions, creature passes, weather, invisible-VFX cleanup — cinema-quality, fast turnaround.',
  },
  {
    key: 'revisions',
    title: '6 usable revisions',
    blurb: 'Every top-tier delivery ships with up to 6 usable edit revisions on request, each returned the same day you ask for it.',
  },
  {
    key: 'stream',
    title: 'Fully live stream',
    blurb: 'The top package broadcasts the ceremony and reception live, then turns the same footage around for every platform the same day.',
  },
];

const AiFeatureSection = () => {
  const [tierPrice, setTierPrice] = useState('Top tier unlocks');
  useEffect(() => {
    getCachedTiers().then((tiers) => {
      const top = tiers.find((t) => t.tierKey === 'top');
      if (!top) return;
      setTierPrice(`Top tier · $${(top.price / 1000).toFixed(0)}k unlocks`);
    });
  }, []);

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-10 py-14 px-6">
      <div className="relative overflow-hidden rounded-md shadow-xl w-full md:w-2/3">
        <img
          alt="Wedding footage reimagined as a retro sitcom episode"
          className="block"
          src="/assets/ai-sitcom.jpg"
          style={{ width: '100%' }}
        />
        <div className="absolute inset-0 border-8 border-card/40 pointer-events-none" />
      </div>
      <div className="flex flex-col gap-4 md:flex-1 pb-8">
        <div className="text-xs uppercase tracking-widest text-primary">
          What the AI rig actually does
        </div>
        <div className="font-display text-2xl text-foreground leading-tight">
          {tierPrice} every one of these.
        </div>
        <div className="grid gap-4">
          {AI_FEATURES.map((f, i) => (
            <div
              key={f.key}
              className="enter-late flex items-start gap-3 pb-4"
              style={{ animationDelay: `${0.15 + i * 0.1}s` }}
            >
              <div className="font-display text-lg text-primary">
                {f.title}
              </div>
              <div className="text-sm text-muted-foreground">
                {f.blurb}
              </div>
            </div>
          ))}
        </div>
        <div className="text-sm text-muted-foreground border-t-1 border-border pt-5">
          Same-day turnaround is the promise: nothing here waits for next week, next month, or a mail-order package.
        </div>
      </div>
    </div>
  );
};

export default AiFeatureSection;

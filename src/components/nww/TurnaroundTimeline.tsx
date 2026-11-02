import { useEffect, useState } from 'react';
import { getCachedSettings } from '@/lib/nwwConfig';

const STAGES = [
  {
    key: 'door',
    marker: 'One',
    label: 'You open a door',
    when: 'Any time, any distance',
    blurb: 'Book the day, hire it late, negotiate the price, or ask us a question. One request, one reply the same day.',
  },
  {
    key: 'crew',
    marker: 'Two',
    label: 'The crew is locked',
    when: 'Before the day',
    blurb: 'We state the crew size, the planner status and the pay window in the reply. You confirm; nothing is assumed.',
  },
  {
    key: 'pay',
    marker: 'Three',
    label: 'Payment lands',
    when: 'Ahead of the day',
    blurb: 'Stripe Connect only. We log the pledge, the desk confirms it, then Stripe opens its card page.',
  },
  {
    key: 'coverage',
    marker: 'Four',
    label: 'We cover the day',
    when: 'Wedding day',
    blurb: 'Cinema cameras, gimbal, audio rig, documentary stills. The AI rig is already running on the card.',
  },
  {
    key: 'edit',
    marker: 'Five',
    label: 'Same-day edits',
    when: 'While the cake is cut',
    blurb: 'Vertical posts, horizontal features, AI series, CGI passes — cinema-graded and posted the same day.',
  },
  {
    key: 'ship',
    marker: 'Six',
    label: 'Drive and DVD ship',
    when: 'The day it ends',
    blurb: 'Custom flash drive and printed DVD, mailed before the thank-you notes are written.',
  },
];

const TurnaroundTimeline = () => {
  const [paymentNote, setPaymentNote] = useState('We collect payment 1-2 weeks ahead of the wedding day unless we agree on different pay times.');
  useEffect(() => {
    getCachedSettings().then((s) => setPaymentNote(s.paymentWindowNote));
  }, []);

  const stages = STAGES.map((stage) =>
    stage.key === 'pay' ? { ...stage, blurb: `${paymentNote} Stripe Connect only — we log the pledge, the desk confirms it, then Stripe opens its card page.` } : stage,
  );

  return (
    <div className="flex flex-col gap-8 py-14 px-6">
      <div className="flex flex-col gap-2">
        <div className="text-xs uppercase tracking-widest text-primary">
          From door to delivered
        </div>
        <div className="font-display text-2xl text-foreground leading-tight">
          Six beats, all of them on the day you booked them.
        </div>
      </div>
      <div className="relative overflow-hidden flex flex-col gap-6 rounded-md p-6">
        <div className="absolute left-4 right-4 top-1/2 h-px bg-border" />
        <div className="absolute left-0 w-1/5 h-px bg-primary shimmer-line" />
        <div className="grid gap-4 w-full md:grid-cols-3 md:gap-6">
          {stages.map((stage, i) => (
            <div
              key={stage.key}
              className="enter-late relative rounded-md border border-border bg-card p-5"
              style={{ animationDelay: `${0.12 + i * 0.14}s` }}
            >
              <div className="flex items-baseline gap-3 pb-2">
                <div className="font-display text-xl text-primary">
                  {stage.marker}
                </div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">
                  {stage.when}
                </div>
              </div>
              <div className="font-display text-lg text-foreground pt-1">
                {stage.label}
              </div>
              <div className="text-sm text-muted-foreground pt-2">
                {stage.blurb}
              </div>
              <div className="flex items-center gap-2 pt-3">
                <span className="inline-block h-2 w-2 rounded-full bg-primary" />
                <span className="text-xs uppercase tracking-widest text-primary">
                  {stage.key === 'edit' ? 'the no-wait promise' : 'same-day reply'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TurnaroundTimeline;

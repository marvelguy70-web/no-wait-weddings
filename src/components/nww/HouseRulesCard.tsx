import { useEffect, useState } from 'react';
import { getCachedSettings } from '@/lib/nwwConfig';

const STATIC_RULES = [
  {
    title: 'Six usable revisions',
    blurb: 'Ask for a change and we cut it. Up to 6 usable edit revisions per request, each one returned the same day you ask for it.',
  },
  {
    title: 'Planner timing',
    blurb: 'The wedding planner is included when you book 6 or more weeks in advance. Inside that window we agree a last-minute hire with you first — nothing gets spruiced to the client without that agreement.',
  },
  {
    title: 'Cinema quality, same day',
    blurb: 'Every clip that leaves our rig is cinema-graded: color, sound mix, vertical and horizontal masters, ready for Instagram, TikTok and YouTube the same day the wedding ends.',
  },
];

const HouseRulesCard = () => {
  const [paymentNote, setPaymentNote] = useState('We collect payment 1-2 weeks ahead of the wedding day unless we agree on different pay times.');
  useEffect(() => {
    getCachedSettings().then((s) => setPaymentNote(s.paymentWindowNote));
  }, []);

  const rules = [...STATIC_RULES, { title: 'Payment timing', blurb: paymentNote }];

  return (
    <div className="grid gap-4 md:grid-cols-2 px-6 py-10">
      {rules.map((rule, i) => (
        <div
          key={rule.title}
          className="enter-late rounded-md border-1 border-border bg-card p-5"
          style={{ animationDelay: `${0.1 + i * 0.12}s` }}
        >
          <div className="font-display text-lg text-primary">
            {rule.title}
          </div>
          <div className="text-sm text-muted-foreground pt-2">
            {rule.blurb}
          </div>
        </div>
      ))}
    </div>
  );
};

export default HouseRulesCard;

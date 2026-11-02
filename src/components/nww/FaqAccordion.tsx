import { useEffect, useState } from 'react';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { getCachedSettings } from '@/lib/nwwConfig';

const STATIC_ENTRIES = [
  {
    key: 'same-day',
    q: 'What does “same-day turnaround” actually mean?',
    a: 'The edit rig is running in the venue while the reception is still on. Vertical cuts for Instagram and TikTok, horizontal masters for YouTube, all cinema-graded — they leave the phone of the couple before the cake is finished. Nothing waits for next week, next month, or a mail-order package.',
  },
  {
    key: 'ai-series',
    q: 'Can we really watch our wedding as an AI sitcom?',
    a: 'Yes. Pick any sitcom or TV-show theme and the same-day rebuild happens inside it: cold-open titles, laugh-track pacing, theme song, and a full “season” of your ceremony. It ships on the same flash drive as the straight cinema cuts.',
  },
  {
    key: 'cgi',
    q: 'Are AI CGI clips extra cost?',
    a: 'No separate line item. Ask for a CGI sequence on the day and we cut it: set extensions, creature passes, weather, invisible-VFX cleanup — cinema quality, fast turnaround, included in the top-tier price.',
  },
  {
    key: 'live',
    q: 'The live stream — does it need a truck or a control room?',
    a: 'The ceremony and reception are broadcast live from the multi-camera rig with a single switched feed, then turned around for every platform the same day. Guests watch on phones and the venue screens; the archive lands on the DVD.',
  },
  {
    key: 'revisions',
    q: 'How many revisions can we ask for?',
    a: 'Up to six usable edit revisions per request, each returned the same day you ask for it. Ask for a re-cut of the first dance, a shorter teaser, a different grade — each version is delivered the same day.',
  },
  {
    key: 'planner',
    q: 'When is the wedding planner included?',
    a: 'Book six or more weeks in advance and the planner is simply included. Inside that window we will not spruice anything: we answer with a last-minute hire agreement — crew size, planner status, and pay timing — and you confirm before we shoot.',
  },
  {
    key: 'price',
    q: 'Can we negotiate the package price?',
    a: 'Yes, through the price-accommodation door. We answer the same day with the crew count, revision count, and turnaround that your number honestly supports — or the closest honest version of it.',
  },
  {
    key: 'physical',
    q: 'What happens to the flash drive and the DVD?',
    a: 'Both are custom-made for your day: the drive holds the same-day cuts, vertical edits, and any AI series or CGI passes; the DVD holds the full broadcast, the feature edit, and every revision you asked for. They are mailed the day the wedding ends.',
  },
];

const FaqAccordion = () => {
  const [paymentNote, setPaymentNote] = useState('We collect payment 1-2 weeks ahead of the wedding day unless we agree on different pay times.');
  useEffect(() => {
    getCachedSettings().then((s) => setPaymentNote(s.paymentWindowNote));
  }, []);

  const entries = [
    STATIC_ENTRIES[0],
    {
      key: 'payment',
      q: 'How does payment work on the day?',
      a: `${paymentNote} Stripe is the accepted route, and only through Stripe Connect: log the amount on the payment desk, the studio confirms or denies it, and only then can a Stripe card page open. Nothing is charged on your own until that confirmation.`,
    },
    ...STATIC_ENTRIES.slice(1),
  ];

  return (
    <div className="flex flex-col md:flex-row items-start gap-10 py-14 px-6">
      <div className="flex flex-col gap-3 md:w-1/3">
        <div className="text-xs uppercase tracking-widest text-primary">
          Straight answers
        </div>
        <div className="font-display text-2xl text-foreground leading-tight">
          Ask the questions couples actually ask us.
        </div>
        <div className="text-sm text-muted-foreground">
          Tapping a question opens the answer. Nothing here is hedged — the same rules apply to every wedding we cover.
        </div>
      </div>
      <div className="md:w-2/3 rounded-md border border-border bg-card p-4">
        <Accordion type="multiple" className="flex flex-col w-full">
          {entries.map((entry) => (
            <AccordionItem key={entry.key} value={entry.key}>
              <AccordionTrigger className="flex flex-1 items-center justify-between py-4 px-4 rounded-sm text-sm font-medium text-foreground transition-all hover:bg-muted hover:text-primary hover:no-underline [&[data-state=open]>svg]:rotate-180">
                {entry.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground leading-normal px-4">
                {entry.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
};

export default FaqAccordion;

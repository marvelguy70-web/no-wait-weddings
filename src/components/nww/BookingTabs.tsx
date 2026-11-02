import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import RequestForm from '@/components/nww/RequestForm';
import CheckoutPanel from '@/components/nww/CheckoutPanel';

const TAB_SPECS = [
  {
    key: 'booking',
    label: 'Book / schedule',
    intro: 'Lock the day. We schedule the crew, confirm the payment window, and start the same-day edit plan before you even sign the contract.',
    fields: [
      { key: 'couple_name', label: 'Couple', type: 'text', required: true },
      { key: 'contact_email', label: 'Email we should reply to', type: 'text', required: true },
      { key: 'wedding_date', label: 'Wedding date', type: 'date', required: true },
      { key: 'venue', label: 'Venue', type: 'text' },
      { key: 'city_state', label: 'City / state', type: 'text' },
      { key: 'guest_count', label: 'Head count', type: 'number' },
      { key: 'tier_key', label: 'Package', type: 'package' },
      { key: 'payment_method', label: 'Provider you will pay through', type: 'provider' },
      { key: 'details', label: 'Anything else we should know', type: 'textarea' },
    ],
    footnote: 'Booked 6+ weeks out? The planner is already included. Inside that window we will propose a last-minute hire agreement before anything is locked.',
  },
  {
    key: 'payment',
    label: 'Pay for your day',
    intro: 'One route now: Stripe. Log the amount you are sending, the studio desk confirms or denies it, and only a confirmed amount can open a Stripe card page.',
    fields: [],
    footnote: '',
  },
  {
    key: 'late_hire',
    label: 'Late last-minute hire',
    intro: 'Day is close and you still want coverage? Tell us and we will answer with the last-minute hire agreement — crew size, planner status, and payment timing we can both work with.',
    fields: [
      { key: 'couple_name', label: 'Couple', type: 'text', required: true },
      { key: 'contact_email', label: 'Email we should reply to', type: 'text', required: true },
      { key: 'wedding_date', label: 'Wedding date', type: 'date', required: true },
      { key: 'venue', label: 'Venue', type: 'text' },
      { key: 'city_state', label: 'City / state', type: 'text' },
      { key: 'tier_key', label: 'Package you want', type: 'package' },
      { key: 'payment_method', label: 'Provider you will pay through', type: 'provider' },
      { key: 'details', label: 'How soon, and what you already arranged', type: 'textarea', required: true },
    ],
    footnote: 'Last-minute hires only proceed on an agreed hire — we state the crew, the planner status, and the pay window in our reply and you confirm before we shoot.',
  },
  {
    key: 'price_accommodation',
    label: 'Price accommodations',
    intro: 'Want a different number than the package price? Propose it here. We answer with what the crew and turnaround can honestly support at that price, or the closest honest version of it.',
    fields: [
      { key: 'couple_name', label: 'Couple', type: 'text', required: true },
      { key: 'contact_email', label: 'Email we should reply to', type: 'text', required: true },
      { key: 'tier_key', label: 'Package you are pricing', type: 'package', required: true },
      { key: 'requested_amount', label: 'Amount you propose', type: 'number', required: true },
      { key: 'payment_method', label: 'Provider you will pay through', type: 'provider', required: true },
      { key: 'details', label: 'Why, and what you are flexible on', type: 'textarea', required: true },
    ],
    footnote: 'Every accommodation gets a written reply the same day, including the crew count and revision count we can deliver at your number.',
  },
  {
    key: 'inquiry',
    label: 'Inquiry email',
    intro: 'Ask us anything: crew, AI series themes, CGI passes, licensing, live stream tech, or where the flash drive and DVD land.',
    fields: [
      { key: 'couple_name', label: 'Couple (optional)', type: 'text' },
      { key: 'contact_email', label: 'Email we should reply to', type: 'text', required: true },
      { key: 'wedding_date', label: 'Date in question (optional)', type: 'date' },
      { key: 'details', label: 'Your question', type: 'textarea', required: true },
    ],
    footnote: '',
  },
];

const BookingTabs = () => {
  return (
    <div className="flex flex-col gap-4 px-6 pb-14">
      <div className="flex items-baseline gap-3 pb-2">
        <div className="font-display text-3xl text-foreground">
          The five doors on a wedding day
        </div>
        <div className="text-sm text-muted-foreground">
          Book it, pay it, hire it late, negotiate the price, or just ask us a question.
        </div>
      </div>
      <Tabs className="w-full">
        <TabsList defaultValue="booking" className="flex flex-wrap items-center justify-start gap-1 w-full bg-muted rounded-md p-1">
          {TAB_SPECS.map((spec) => (
            <TabsTrigger key={spec.key} value={spec.key}>
              {spec.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {TAB_SPECS.map((spec) => (
          <TabsContent key={spec.key} value={spec.key}>
            {spec.key === 'payment'
              ? <CheckoutPanel />
              : <RequestForm
                  kind={spec.key}
                  heading={spec.label}
                  intro={spec.intro}
                  fields={spec.fields}
                  footnote={spec.footnote}
                  mailto={spec.key === 'inquiry'}
                />}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default BookingTabs;

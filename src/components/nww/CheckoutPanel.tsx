import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { getCachedSettings, getCachedTiers, submitRequest, loadRequests, formatUsd } from '@/lib/nwwConfig';
import { supabase } from '@/integrations/supabase/client';
import { stripeChargePrepare, stripeChargeFinalize, CHARGE_LABELS } from '@/lib/stripeConnect';
import { readFields } from '@/lib/formFields';

const FIELD_INPUT = 'rounded-sm border border-input bg-popover px-3 py-2 text-sm';
const FIELD_SELECT = 'rounded-sm border border-input bg-popover p-2 text-sm';

const CheckoutPanel = () => {
  const [settings, setSettings] = useState<any>(null);
  const [packages, setPackages] = useState<{ key: string; label: string; price: number }[]>([]);
  const [ownRequests, setOwnRequests] = useState<any[]>([]);
  const [payable, setPayable] = useState<any[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [openedUrl, setOpenedUrl] = useState('');

  useEffect(() => {
    getCachedSettings().then(setSettings);
    getCachedTiers().then((tiers) =>
      setPackages(tiers.filter((t) => !t.isAddon).map((t) => ({ key: t.tierKey, label: t.label, price: t.price }))),
    );
    supabase.auth
      .getUser()
      .then((result) => {
        const email = String(result?.data?.user?.email ?? '').toLowerCase();
        setSignedIn(Boolean(email));
        if (!email) return;
        loadRequests()
          .then((rows) => {
            const mine = rows.filter((row) => String(row.contact_email ?? '').toLowerCase() === email);
            setOwnRequests(mine);
            setPayable(mine.filter((row) => ['approved', 'checkout_ready'].includes(String(row.charge_state ?? ''))));
          })
          .then(() => void 0);
      });
  }, []);

  if (!settings) {
    return <div className="p-6 text-muted-foreground text-sm">Payment desk is loading…</div>;
  }

  return (
    <div className="rounded-md border border-border bg-card p-6">
      <div className="flex flex-col gap-2 pb-4">
        <div className="text-xs uppercase tracking-widest text-primary">
          Payment desk
        </div>
        <div className="font-display text-2xl text-foreground leading-tight">
          Send us the money for your wedding day.
        </div>
        <div className="text-sm text-muted-foreground">
          Log the amount you are sending. It goes to the studio desk first: the owner confirms or denies it, and only a
          confirmed amount can open a Stripe card page. No Stripe account of our own is assumed — the couple connects
          their own with the log-in-with-Stripe button, and nothing is pushed until the desk says yes.
        </div>
      </div>
      <div className="rounded-md border border-input bg-popover p-4">
        <div className="flex items-baseline justify-between gap-3 pb-2">
          <div className="text-xs uppercase tracking-widest text-primary">
            Card charges
          </div>
          <button
            className="rounded-sm border border-input px-3 py-2 text-sm text-muted-foreground"
            type="button"
            onClick={(event) =>
              supabase.auth
                .getUser()
                .then((result) => {
                  const email = String(result?.data?.user?.email ?? '').toLowerCase();
                  loadRequests().then((rows) => {
                    const mine = rows.filter((row) => String(row.contact_email ?? '').toLowerCase() === email);
                    setOwnRequests(mine);
                    setPayable(mine.filter((row) => ['approved', 'checkout_ready'].includes(String(row.charge_state ?? ''))));
                  });
                })
            }
          >
            Check again
          </button>
        </div>
        <div className="pt-2 text-sm text-muted-foreground">
          {signedIn
            ? payable.length
              ? 'These amounts were confirmed by the desk — open the card page for one.'
              : 'No confirmed amount yet. Log your pledge, then wait for the owner to confirm it.'
            : 'Sign in with the email you logged under to open a card page. Pledges still get logged without signing in.'}
        </div>
      </div>
      <div className="grid gap-4">
        {payable.map((row) => (
          <div key={row.id} className="flex items-center gap-4 pb-3 border-t border-border">
            <div className="flex items-center gap-2">
              <span className="inline-block h-1 w-1 rounded-sm bg-primary" />
              <span className="text-sm font-medium text-foreground">
                {formatUsd(Number(row.requested_amount))} — {CHARGE_LABELS[row.charge_state] ?? row.charge_state}
              </span>
            </div>
            <button
              className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium"
              type="button"
              onClick={(event) =>
                stripeChargePrepare(row.id).then((result) => {
                  if (!result.url) {
                    useToast({ title: 'Stripe could not open', description: result.error, isDestructive: true });
                    return;
                  }
                  setOpenedUrl(result.url);
                  window.open(result.url, '_stripe_card', 'width=620,height=720');
                  useToast({
                    title: 'Card page opened',
                    description: 'Enter your card on the Stripe page — the amount stays the one you logged.',
                  });
                })
              }
            >
              Open the card page
            </button>
            <button
              className="rounded-sm border border-input px-3 py-2 text-sm text-muted-foreground"
              type="button"
              onClick={(event) =>
                stripeChargeFinalize(row.id).then((result) => {
                  if (result.error) {
                    useToast({ title: 'Charge check failed', description: result.error, isDestructive: true });
                    return;
                  }
                  useToast({
                    title: result.chargeState === 'charged' ? 'Card charge went through' : 'Card charge not completed',
                    description: `Stripe reports the charge as ${CHARGE_LABELS[result.chargeState] ?? result.chargeState}.`,
                  });
                  loadRequests()
                    .then((rows) => {
                      const mine = rows.filter((row2) => String(row2.contact_email ?? '').toLowerCase() === String(row.contact_email ?? '').toLowerCase());
                      setOwnRequests(mine);
                      setPayable(mine.filter((row2) => ['approved', 'checkout_ready'].includes(String(row2.charge_state ?? ''))));
                    });
                })
              }
            >
              Check the card charge
            </button>
          </div>
        ))}
      </div>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const elements = readFields(event);
          const couple = elements.couple_name?.value ?? '';
          const email = elements.contact_email?.value ?? '';
          const tier = elements.tier_key?.value ?? '';
          const amount = Number(String(elements.requested_amount?.value ?? '').replace(/[^0-9.]/g, ''));
          if (!email || !couple || !amount) {
            useToast({
              title: 'Pledge needs more',
              description: 'Add the couple name, the email we should reply to, and the amount you are sending.',
              isDestructive: true,
            });
            return;
          }
          submitRequest('payment', {
            couple_name: couple,
            contact_email: email,
            tier_key: tier,
            payment_method: 'stripe',
            requested_amount: amount,
          }).then((err) => {
            if (err) {
              useToast({ title: 'Could not log pledge', description: err, isDestructive: true });
              return;
            }
            supabase.auth.getUser().then((result) => {
              const signedEmail = String(result?.data?.user?.email ?? '').toLowerCase();
              if (!signedEmail) {
                useToast({
                  title: 'Pledge logged',
                  description: 'The desk will confirm or deny it — then your card page appears here.',
                });
                return;
              }
              loadRequests()
                .then((rows) => {
                  const mine = rows.filter((row) => String(row.contact_email ?? '').toLowerCase() === signedEmail);
                  setOwnRequests(mine);
                  setPayable(mine.filter((row) => ['approved', 'checkout_ready'].includes(String(row.charge_state ?? ''))));
                })
                .then(() => {
                  useToast({
                    title: 'Pledge logged',
                    description: `We hold ${formatUsd(amount)} until the owner confirms it. No charge starts before that.`,
                  });
                });
            });
          });
        }}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Couple (required)</div>
            <input className={FIELD_INPUT} name="couple_name" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Email we should reply to (required)</div>
            <input className={FIELD_INPUT} name="contact_email" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Package</div>
            <select className={FIELD_SELECT} name="tier_key">
              {packages.map((p) => <option key={p.key} value={p.key}>{p.label} — {formatUsd(p.price)}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Amount you are sending (required)</div>
            <input className={FIELD_INPUT} name="requested_amount" />
          </div>
        </div>
        <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" type="submit">
          Log payment pledge
        </button>
      </form>
      {openedUrl && (
        <div className="pt-3 text-xs text-muted-foreground break-all">
          Popup blocked? Open Stripe's page yourself: <span className="font-mono">{openedUrl}</span>
        </div>
      )}
      <div className="text-xs text-muted-foreground pt-3">
        Card charges run through Stripe only, and only for amounts the desk confirmed. Stripe hands back its own
        payment page, so this site never touches your card details — the only key the browser holds is public.
      </div>
    </div>
  );
};

export default CheckoutPanel;

import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { getCachedSettings, getCachedTiers, submitRequest, formatUsd, PROVIDER_META } from '@/lib/nwwConfig';

const CheckoutPanel = () => {
  const [settings, setSettings] = useState<any>(null);
  const [packages, setPackages] = useState<{ key: string; label: string; price: number }[]>([]);
  const [enabled, setEnabled] = useState<string[]>([]);
  const [links, setLinks] = useState<any>({});

  useEffect(() => {
    getCachedSettings().then((s) => {
      setSettings(s);
      setEnabled(s.enabledProviders);
      setLinks(s.links);
    });
    getCachedTiers().then((tiers) =>
      setPackages(tiers.filter((t) => !t.isAddon).map((t) => ({ key: t.tierKey, label: t.label, price: t.price }))),
    );
  }, []);

  if (!settings) {
    return <div className="p-6 text-muted-foreground text-sm">Payment desk is loading…</div>;
  }

  const providerRowFor = (providerKey: string) => {
    const meta = PROVIDER_META[providerKey];
    const url = links[providerKey];
    return (
      <div key={providerKey} className="flex items-center gap-4 pb-4">
        <div className="flex items-center gap-2">
          <span className="inline-block h-1 w-1 rounded-sm" style={{ backgroundColor: meta.color }} />
          <span className="text-sm font-medium text-foreground">{meta.label}</span>
        </div>
        <div className="text-sm text-muted-foreground">
          {url
            ? <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Open our {meta.label} link</a>
            : <span>Link not set yet — the owner adds it in the admin panel.</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-md border-1 border-border bg-card p-6">
      <div className="flex flex-col gap-2 pb-4">
        <div className="text-xs uppercase tracking-widest text-primary">
          Payment desk
        </div>
        <div className="font-display text-2xl text-foreground leading-tight">
          Send us the money for your wedding day.
        </div>
        <div className="text-sm text-muted-foreground">
          We accept Cash App, PayPal and Venmo only — no card charge, no deposit to unlock, no invoice three months later.
        </div>
      </div>
      <div className="grid gap-4">
        {enabled.map((p) => providerRowFor(p))}
      </div>
      <div className="text-sm text-muted-foreground border-t-1 border-border pt-5 pb-4">
        {settings.paymentWindowNote}
      </div>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const elements = event.target.elements;
          const couple = elements.couple_name?.value ?? '';
          const email = elements.contact_email?.value ?? '';
          const tier = elements.tier_key?.value ?? '';
          const provider = elements.payment_method?.value ?? '';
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
            payment_method: provider,
            requested_amount: amount,
          }).then((err) => {
            if (err) {
              useToast({ title: 'Could not log pledge', description: err, isDestructive: true });
              return;
            }
            const url = links[provider];
            useToast({
              title: 'Pledge logged',
              description: url
                ? `Opening our ${PROVIDER_META[provider].label} link — send ${formatUsd(amount)} and we will confirm receipt the same day.`
                : `Pledge saved. The ${PROVIDER_META[provider].label} link is not configured yet, so the owner will send it in your reply.`,
            });
            if (url) window.open(url, '_blank', 'noopener=yes');
          });
        }}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Couple (required)</div>
            <input className="rounded-sm border-1 border-input bg-popover px-3 py-2 text-sm" name="couple_name" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Email we should reply to (required)</div>
            <input className="rounded-sm border-1 border-input bg-popover px-3 py-2 text-sm" name="contact_email" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Package</div>
            <select className="rounded-sm border-1 border-input bg-popover p-2 text-sm" name="tier_key">
              {packages.map((p) => <option key={p.key} value={p.key}>{p.label} — {formatUsd(p.price)}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Amount you are sending (required)</div>
            <input className="rounded-sm border-1 border-input bg-popover px-3 py-2 text-sm" name="requested_amount" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Pay through (required)</div>
            <select className="rounded-sm border-1 border-input bg-popover p-2 text-sm" name="payment_method">
              {enabled.map((p) => <option key={p} value={p}>{PROVIDER_META[p].label}</option>)}
            </select>
          </div>
        </div>
        <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" type="submit">
          Log payment pledge
        </button>
      </form>
      <div className="text-xs text-muted-foreground pt-3">
        Only Cash App, PayPal and Venmo are accepted by default. A Stripe payment link can be switched on from the admin panel if you would rather send one link that covers all three.
      </div>
    </div>
  );
};

export default CheckoutPanel;

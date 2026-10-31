import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { refreshSettings, saveSettings, PROVIDER_META, PROVIDER_ORDER } from '@/lib/nwwConfig';

const FIELD_ROWS = [
  { key: 'contact_email', label: 'Inquiry email — where every inquiry and reply lands', type: 'text' },
  { key: 'admin_email', label: 'Admin account email (the signed-in account allowed to manage this panel)', type: 'text' },
  { key: 'cashapp_url', label: 'Cash App payment link', type: 'text' },
  { key: 'paypal_url', label: 'PayPal payment link', type: 'text' },
  { key: 'venmo_url', label: 'Venmo payment link', type: 'text' },
  { key: 'stripe_url', label: 'Stripe payment-link URL (optional — a dashboard link, no integration needed)', type: 'text' },
  { key: 'enabled_providers', label: 'Accepted providers, comma separated (cashapp, paypal, venmo, stripe)', type: 'text' },
  { key: 'payment_window_note', label: 'Payment timing note shown on the payment tab', type: 'textarea' },
];

const LINK_KEYS = ['cashapp_url', 'paypal_url', 'venmo_url', 'stripe_url'];

const FIELD_INPUT = 'rounded-sm border border-input bg-popover px-3 py-2 text-sm';
const FIELD_TEXTAREA = 'rounded-sm border border-input bg-popover p-2 text-sm';
const FIELD_SELECT = 'rounded-sm border border-input bg-popover p-2 text-sm';
const GHOST_BUTTON = 'rounded-sm border border-input px-3 py-2 text-sm text-muted-foreground';

const AdminSettingsForm = () => {
  const [settings, setSettings] = useState<any>({ links: {} });
  useEffect(() => {
    refreshSettings().then(setSettings);
  }, []);

  const currentFor = (fieldKey: string) => {
    if (fieldKey === 'enabled_providers') return (settings.enabledProviders ?? []).join(', ');
    if (fieldKey === 'primary_provider') return settings.primaryProvider ?? 'cashapp';
    if (LINK_KEYS.includes(fieldKey)) return (settings.links ?? {})[fieldKey.replace('_url', '')] ?? '';
    const columnMap = {
      contact_email: 'contactEmail',
      admin_email: 'adminEmail',
      payment_window_note: 'paymentWindowNote',
    };
    return settings[columnMap[fieldKey]] ?? '';
  };

  return (
    <div className="rounded-md border border-border bg-card p-6">
      <div className="flex flex-col gap-2 pb-3">
        <div className="text-xs uppercase tracking-widest text-primary">
          Payment and contact control
        </div>
        <div className="text-sm text-muted-foreground">
          Edit anything here and the public site updates the moment you save. Cash App, PayPal and Venmo are the accepted
          providers; Stripe is optional and is only ever a link you paste.
        </div>
      </div>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const elements = event.target.elements;
          const patch: Record<string, string> = {};
          FIELD_ROWS.forEach((row) => {
            const value = String(elements[row.key]?.value ?? '').trim();
            if (value) patch[row.key] = value;
          });
          const providerValue = String(elements.primary_provider?.value ?? '').trim();
          if (providerValue) patch.primary_provider = providerValue;
          if (!Object.keys(patch).length) {
            useToast({ title: 'Nothing to save', description: 'Fill only the fields you want changed.', isDestructive: true });
            return;
          }
          saveSettings(patch)
            .then(() => refreshSettings().then(setSettings))
            .then(() => {
              useToast({
                title: 'Settings saved',
                description: `${Object.keys(patch).length} field(s) saved — the public site now serves the new values.`,
              });
            });
        }}
      >
        {FIELD_ROWS.map((row) => (
          <div key={row.key} className="flex flex-col gap-2 pb-3">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">
              {row.label}
              <span className="text-xs text-muted-foreground"> (blank = leave unchanged)</span>
            </div>
            {row.type === 'textarea'
              ? <textarea className={FIELD_TEXTAREA} name={row.key} />
              : <input className={FIELD_INPUT} name={row.key} value={currentFor(row.key)} />}
          </div>
        ))}
        <div className="flex flex-col gap-2 pt-2">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Default provider shown first</div>
          <select className={FIELD_SELECT} name="primary_provider" value={currentFor('primary_provider')}>
            {PROVIDER_ORDER.map((p) => <option key={p} value={p}>{PROVIDER_META[p].label}</option>)}
          </select>
        </div>
        <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" type="submit">
          Save settings
        </button>
        <button
          className={GHOST_BUTTON}
          type="button"
          onClick={(event) => refreshSettings().then(setSettings)}
        >
          Reload current values
        </button>
      </form>
      <div className="text-xs text-muted-foreground pt-3">
        Current accepted providers: {(settings.enabledProviders ?? []).map((p) => PROVIDER_META[p].label).join(', ') || 'none set'}.
      </div>
    </div>
  );
};

export default AdminSettingsForm;

import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { refreshSettings, saveSettings } from '@/lib/nwwConfig';
import { readFields } from '@/lib/formFields';

const FIELD_ROWS = [
  { key: 'contact_email', label: 'Inquiry email — where every inquiry and reply lands', type: 'text' },
  { key: 'admin_email', label: 'Admin account email (the signed-in account allowed to manage this panel)', type: 'text' },
  { key: 'payment_window_note', label: 'Payment timing note shown on the payment tab', type: 'textarea' },
];

const FIELD_INPUT = 'rounded-sm border border-input bg-popover px-3 py-2 text-sm';
const FIELD_TEXTAREA = 'rounded-sm border border-input bg-popover p-2 text-sm';
const GHOST_BUTTON = 'rounded-sm border border-input px-3 py-2 text-sm text-muted-foreground';

const AdminSettingsForm = () => {
  const [settings, setSettings] = useState<any>({});
  useEffect(() => {
    refreshSettings().then(setSettings);
  }, []);

  const currentFor = (fieldKey: string) => {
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
          Contact and payment timing
        </div>
        <div className="text-sm text-muted-foreground">
          Wallet links are gone. Card charges now run through Stripe Connect: log in with Stripe in the panel below,
          then confirm or deny each amount on the charge desk.
        </div>
      </div>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const elements = readFields(event);
          const patch: Record<string, string> = {};
          FIELD_ROWS.forEach((row) => {
            const value = String(elements[row.key]?.value ?? '').trim();
            if (value) patch[row.key] = value;
          });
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
        Stripe connection: {settings.paymentWindowNote ? 'charges follow the timing note below' : 'the timing note is unset'}.
      </div>
    </div>
  );
};

export default AdminSettingsForm;

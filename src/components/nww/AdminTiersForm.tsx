import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { refreshTiers, saveTier, formatUsd } from '@/lib/nwwConfig';
import { readFields } from '@/lib/formFields';

const EDITABLE_ROWS = [
  { key: 'label', label: 'Package name', type: 'text' },
  { key: 'price', label: 'Price in USD', type: 'number' },
  { key: 'tagline', label: 'One-line pitch', type: 'text' },
  { key: 'lead_time', label: 'Booking / payment lead time', type: 'textarea' },
];

const FIELD_INPUT = 'rounded-sm border border-input bg-popover px-3 py-2 text-sm';
const FIELD_TEXTAREA = 'rounded-sm border border-input bg-popover p-2 text-sm';

const AdminTiersForm = () => {
  const [tiers, setTiers] = useState<any[]>([]);
  useEffect(() => {
    refreshTiers().then(setTiers);
  }, []);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <div className="text-xs uppercase tracking-widest text-primary">
          Package ledger
        </div>
        <div className="text-sm text-muted-foreground">
          Change a price or a line here and the public package cards update on the next refresh.
        </div>
      </div>
      {tiers.map((tier) => (
        <div
          key={tier.tierKey}
          className="rounded-md border border-border bg-card p-5"
        >
          <div className="flex items-baseline gap-3 pb-2">
            <div className="font-display text-xl text-foreground">
              {tier.label}
            </div>
            <div className="text-sm text-muted-foreground">
              {formatUsd(tier.price)}
            </div>
          </div>
          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const elements = readFields(event);
              const patch: Record<string, unknown> = {};
              EDITABLE_ROWS.forEach((row) => {
                const node = elements[`${tier.tierKey}_${row.key}`];
                const value = String(node?.value ?? '').trim();
                if (!value) return;
                patch[row.key] = row.key === 'price' ? Number(value.replace(/[^0-9.]/g, '')) : value;
              });
              const includes = String(elements[`${tier.tierKey}_includes`]?.value ?? '').trim();
              if (includes) patch.includes = includes;
              if (!Object.keys(patch).length) {
                useToast({ title: 'Nothing to save', description: 'Fill only what you want changed.', isDestructive: true });
                return;
              }
              saveTier(tier.tierKey, patch)
                .then(() => refreshTiers().then(setTiers))
                .then(() => {
                  useToast({ title: 'Package saved', description: `${tier.label} now reads ${String(patch.label ?? tier.label)} at ${String(patch.price ?? tier.price)}.` });
                });
            }}
          >
            {EDITABLE_ROWS.map((row) => (
              <div key={row.key} className="flex flex-col gap-2">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">
                  {row.label} <span className="text-muted-foreground">(blank = unchanged)</span>
                </div>
                {row.type === 'textarea'
                  ? <textarea className={FIELD_TEXTAREA} name={`${tier.tierKey}_${row.key}`} />
                  : <input className={FIELD_INPUT} name={`${tier.tierKey}_${row.key}`} value={row.key === 'price' ? tier.price : (row.key === 'label' ? tier.label : (row.key === 'tagline' ? tier.tagline : tier.leadTime))} />}
              </div>
            ))}
            <div className="flex flex-col gap-2">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">
                What is included — one item per line (blank = unchanged)
              </div>
              <textarea
                className={FIELD_TEXTAREA}
                name={`${tier.tierKey}_includes`}
              />
            </div>
            <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" type="submit">
              Save {tier.label}
            </button>
          </form>
        </div>
      ))}
    </div>
  );
};

export default AdminTiersForm;

import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { getCachedSettings, getCachedTiers, submitRequest, PROVIDER_META } from '@/lib/nwwConfig';
import { readFields } from '@/lib/formFields';

export type FieldSpec = {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'date' | 'number' | 'provider' | 'package';
  required?: boolean;
};

const FIELD_BLURB: Record<string, string> = {
  couple_name: 'How the couple signs it',
  contact_email: 'Best email for our reply',
  contact_phone: 'Optional call number',
  wedding_date: 'Date of the day we cover',
  venue: 'Venue or estate name',
  city_state: 'Where the wedding lands',
  guest_count: 'Approximate head count',
  tier_key: 'Package you are booking',
  requested_amount: 'Amount you want to send us',
  payment_method: 'Provider you will pay through',
  details: 'Anything we need to know',
};

const FIELD_INPUT = 'rounded-sm border border-input bg-popover px-3 py-2 text-sm';
const FIELD_TEXTAREA = 'rounded-sm border border-input bg-popover p-3 text-sm';
const FIELD_SELECT = 'rounded-sm border border-input bg-popover p-2 text-sm';

const RequestForm = (props: any) => {
  const { kind, heading, intro, fields, footnote, mailto } = props;
  const specs = (fields ?? []) as FieldSpec[];
  const [providerOptions, setProviderOptions] = useState<string[]>([]);
  const [packageOptions, setPackageOptions] = useState<{ key: string; label: string }[]>([]);
  const [contactEmail, setContactEmail] = useState('');

  useEffect(() => {
    getCachedSettings().then((s) => {
      setProviderOptions(s.enabledProviders);
      setContactEmail(s.contactEmail);
    });
    getCachedTiers().then((tiers) =>
      setPackageOptions(tiers.filter((t) => !t.isAddon).map((t) => ({ key: t.tierKey, label: t.label }))),
    );
  }, []);

  const rowFor = (spec: FieldSpec) => {
    const labelEl = <label className="text-xs uppercase tracking-widest text-muted-foreground">
      {spec.label}
      {spec.required ? ' (required)' : ''}
    </label>;
    const blurb = FIELD_BLURB[spec.key];
    let controlEl;
    if (spec.type === 'textarea') {
      controlEl = <textarea className={FIELD_TEXTAREA} name={spec.key} />;
    } else if (spec.type === 'number') {
      controlEl = <input className={FIELD_INPUT} name={spec.key} />;
    } else if (spec.type === 'date') {
      controlEl = <input className={FIELD_INPUT} type="date" name={spec.key} />;
    } else if (spec.type === 'provider') {
      controlEl = <select className={FIELD_SELECT} name={spec.key}>
        {providerOptions.map((p) => <option key={p} value={p}>{PROVIDER_META[p].label}</option>)}
      </select>;
    } else if (spec.type === 'package') {
      controlEl = <select className={FIELD_SELECT} name={spec.key}>
        {packageOptions.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
      </select>;
    } else {
      controlEl = <input className={FIELD_INPUT} name={spec.key} />;
    }
    return { labelEl, controlEl, blurb };
  };

  const submitWith = (event: any, inputs: any[]) => {
    const payload: Record<string, unknown> = {};
    const missing: string[] = [];
    specs.forEach((spec, i) => {
      const node = inputs[i];
      const raw = node.value ?? '';
      const value = typeof raw === 'string' ? raw.trim() : raw;
      if (spec.type === 'number') {
        const n = Number(String(value).replace(/[^0-9.]/g, ''));
        payload[spec.key] = Number.isFinite(n) ? n : null;
      } else {
        payload[spec.key] = value || null;
      }
      if (spec.required && !value) missing.push(spec.label);
    });
    if (missing.length) {
      useToast({
        title: 'Missing detail',
        description: `We need ${missing.join(' and ')} before we can log this request.`,
        isDestructive: true,
      });
      return;
    }
    submitRequest(kind as string, payload).then((err) => {
      if (err) {
        useToast({ title: 'Could not log request', description: err, isDestructive: true });
        return;
      }
      useToast({
        title: 'Request logged',
        description: `${heading} request saved to the owner's request desk — we will email ${contactEmail} with the details.`,
      });
    });
  };

  const mailtoHref = `mailto:${contactEmail}?subject=${encodeURIComponent('No Wait Weddings inquiry')}&body=${encodeURIComponent('Add your wedding details here.')}`;

  return (
    <div className="relative overflow-hidden rounded-md border border-border bg-card p-6">
      <form
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          submitWith(event, specs.map((spec) => readFields(event)[spec.key]));
        }}
      >
        <div className="flex flex-col gap-1.5 pb-2">
          <div className="font-display text-lg text-foreground">
            {heading}
          </div>
          <div className="text-sm text-muted-foreground">
            {intro}
          </div>
        </div>
        {specs.map((spec) => {
          const row = rowFor(spec);
          return (
            <div key={spec.key} className="flex flex-col gap-1.5 pb-3">
              {row.labelEl}
              {row.controlEl}
              {row.blurb ? <div className="text-xs text-muted-foreground">{row.blurb}</div> : null}
            </div>
          );
        })}
        <div className="flex items-center gap-3 pt-2">
          <button
            className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium"
            type="submit"
          >
            Send request
          </button>
          <button className="rounded-sm border border-input px-3 py-2 text-sm text-muted-foreground" type="reset">
            Clear
          </button>
        </div>
      </form>
      <div className="text-xs text-muted-foreground border-t border-border pt-4">
        {mailto ? (
          <>
            Prefer to write it yourself?{' '}
            <a className="text-primary underline underline-offset-4" href={mailtoHref}>
              Email {contactEmail}
            </a>{' '}
            directly — we answer every inquiry the same day it lands.
          </>
        ) : (
          footnote ?? ''
        )}
      </div>
    </div>
  );
};

export default RequestForm;

import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { loadRequests, setChargeDecision, formatUsd } from '@/lib/nwwConfig';
import { stripeConnectStatus, CHARGE_LABELS } from '@/lib/stripeConnect';
import { readFields } from '@/lib/formFields';

const DECISION_OPTIONS = ['confirm', 'deny'];

const ChargeReviewDesk = () => {
  const [requests, setRequests] = useState<any[]>([]);
  useEffect(() => {
    loadRequests().then(setRequests);
  }, []);

  const chargeable = requests.filter((row) => Number(row.requested_amount ?? 0) > 0);
  const waiting = chargeable.filter((row) => (row.charge_state ?? 'awaiting_review') === 'awaiting_review');

  const rowLabel = (row: any) =>
    `${formatUsd(Number(row.requested_amount))} · ${row.couple_name || row.contact_email || 'no name'}`;

  const [connectState, setConnectState] = useState<any>({ connected: false, feePercent: 0, error: '' });
  useEffect(() => {
    stripeConnectStatus().then(setConnectState);
  }, []);

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex items-baseline justify-between gap-3 pb-2 border-b border-border">
        <div className="font-display text-xl text-foreground">
          Charge review — {waiting.length} waiting
        </div>
        <button
          className="rounded-sm border border-input px-3 py-2 text-sm text-muted-foreground"
          type="button"
          onClick={(event) => loadRequests().then(setRequests)}
        >
          Reload ledger
        </button>
      </div>
      <div className="rounded-md border border-border bg-card p-4">
        <div className="text-sm text-muted-foreground">
          Nothing reaches a card until this desk says yes. Confirming an amount only lets that couple
          open a Stripe card page — denying it keeps the money out of Stripe entirely.
        </div>
        <div className="flex items-center gap-3 pt-3">
          <div className="rounded-sm border border-input px-3 py-2 text-sm text-muted-foreground">
            Stripe account: {connectState.connected ? `connected (${connectState.accountLabel})` : 'not connected yet'}
          </div>
          <div className="rounded-sm border border-input px-3 py-2 text-sm text-muted-foreground">
            Stripe keeps about {connectState.feePercent}% of a confirmed card charge.
          </div>
          {connectState.error && (
            <div className="rounded-sm border border-destructive px-3 py-2 text-sm text-destructive">
              {connectState.error}
            </div>
          )}
        </div>
      </div>
      <div className="w-full overflow-hidden rounded-md border border-border bg-card">
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted text-xs uppercase tracking-widest text-muted-foreground">
                <th className="py-2 px-3 text-left">Logged</th>
                <th className="py-2 px-3 text-left">Couple</th>
                <th className="py-2 px-3 text-left">Amount</th>
                <th className="py-2 px-3 text-left">Charge state</th>
                <th className="py-2 px-3 text-left">Decision</th>
              </tr>
            </thead>
            <tbody>
              {chargeable.map((row) => (
                <tr key={row.id} className="text-sm text-muted-foreground border-t border-border">
                  <td className="py-2 px-3">{new Date(row.created_at).toLocaleString()}</td>
                  <td className="py-2 px-3">{row.couple_name || row.contact_email}</td>
                  <td className="py-2 px-3">{formatUsd(Number(row.requested_amount))}</td>
                  <td className="py-2 px-3">{CHARGE_LABELS[row.charge_state ?? 'awaiting_review'] ?? row.charge_state}</td>
                  <td className="py-2 px-3">{row.charge_decision ?? 'pending'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="rounded-md border border-border bg-popover p-5">
        <div className="flex flex-col gap-2 pb-2">
          <div className="text-xs uppercase tracking-widest text-primary">
            Confirm or deny an amount
          </div>
          <div className="text-sm text-muted-foreground">
            Pick one row and one verdict. Only confirmed amounts may be pushed to a card.
          </div>
        </div>
        <form
          className="flex items-center gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const elements = readFields(event);
            const requestId = elements.request_id?.value ?? '';
            const decision = elements.decision?.value ?? '';
            if (!requestId || !decision) {
              useToast({ title: 'Pick both', description: 'Choose the request and the verdict.', isDestructive: true });
              return;
            }
            setChargeDecision(requestId, decision)
              .then(() => loadRequests().then(setRequests))
              .then(() => {
                useToast({
                  title: decision === 'confirm' ? 'Amount confirmed' : 'Amount denied',
                  description:
                    decision === 'confirm'
                      ? 'That couple can now open the Stripe card page for this amount.'
                      : 'No card charge can be made for that request.',
                });
              });
          }}
        >
          <select className="rounded-sm border border-input bg-card p-2 text-sm w-1/3" name="request_id">
            {chargeable.map((row) => (
              <option key={row.id} value={row.id}>
                {rowLabel(row)} — {CHARGE_LABELS[row.charge_state ?? 'awaiting_review'] ?? row.charge_state}
              </option>
            ))}
          </select>
          <select name="decision" className="rounded-sm border border-input bg-card p-2 text-sm">
            {DECISION_OPTIONS.map((verdict) => (
              <option key={verdict} value={verdict}>
                {verdict === 'confirm' ? 'Confirm this amount' : 'Deny — do not charge'}
              </option>
            ))}
          </select>
          <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" type="submit">
            Record the verdict
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChargeReviewDesk;

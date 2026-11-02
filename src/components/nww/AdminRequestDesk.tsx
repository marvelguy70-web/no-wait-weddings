import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { loadRequests, setRequestStatus, REQUEST_LABELS, PROVIDER_META, formatUsd } from '@/lib/nwwConfig';
import { readFields } from '@/lib/formFields';

const STATUS_OPTIONS = ['new', 'reviewing', 'quoted', 'confirmed', 'declined'];

const AdminRequestDesk = () => {
  const [requests, setRequests] = useState<any[]>([]);
  useEffect(() => {
    loadRequests().then(setRequests);
  }, []);

  const optionLabel = (row: any) =>
    `${REQUEST_LABELS[row.kind] ?? row.kind} · ${row.couple_name || 'no name'} · ${row.wedding_date ?? 'no date'}`;

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex items-baseline justify-between gap-3 pb-2">
        <div className="font-display text-xl text-foreground">
          Request desk — {requests.length} logged
        </div>
        <button
          className="rounded-sm border border-input px-3 py-2 text-sm text-muted-foreground"
          type="button"
          onClick={(event) => loadRequests().then(setRequests)}
        >
          Reload desk
        </button>
      </div>
      <div className="w-full overflow-hidden rounded-md border border-border bg-card">
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted text-xs uppercase tracking-widest text-muted-foreground">
                <th className="py-2 px-3 text-left">Logged</th>
                <th className="py-2 px-3 text-left">Kind</th>
                <th className="py-2 px-3 text-left">Couple</th>
                <th className="py-2 px-3 text-left">Email</th>
                <th className="py-2 px-3 text-left">Date</th>
                <th className="py-2 px-3 text-left">Venue</th>
                <th className="py-2 px-3 text-left">Amount</th>
                <th className="py-2 px-3 text-left">Provider</th>
                <th className="py-2 px-3 text-left">Status</th>
                <th className="py-2 px-3 text-left">Details</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((row) => (
                <tr key={row.id} className="text-sm text-muted-foreground border-t border-border">
                  <td className="py-2 px-3">{new Date(row.created_at).toLocaleString()}</td>
                  <td className="py-2 px-3">{REQUEST_LABELS[row.kind] ?? row.kind}</td>
                  <td className="py-2 px-3">{row.couple_name}</td>
                  <td className="py-2 px-3">{row.contact_email}</td>
                  <td className="py-2 px-3">{row.wedding_date}</td>
                  <td className="py-2 px-3">{row.venue}</td>
                  <td className="py-2 px-3">{row.requested_amount ? formatUsd(Number(row.requested_amount)) : ''}</td>
                  <td className="py-2 px-3">{PROVIDER_META[row.payment_method]?.label ?? row.payment_method}</td>
                  <td className="py-2 px-3">{row.status}</td>
                  <td className="py-2 px-3 max-w-1/3 truncate">{row.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="rounded-md border border-border bg-popover p-5">
        <div className="flex flex-col gap-2 pb-2">
          <div className="text-xs uppercase tracking-widest text-primary">
            Move a request
          </div>
          <div className="text-sm text-muted-foreground">
            Pick the request and the status you want it to hold — the couple gets told the same day.
          </div>
        </div>
        <form
          className="flex items-center gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const elements = readFields(event);
            const requestId = elements.request_id?.value ?? '';
            const status = elements.status?.value ?? '';
            if (!requestId || !status) {
              useToast({ title: 'Pick both', description: 'Choose the request and the new status.', isDestructive: true });
              return;
            }
            setRequestStatus(requestId, status)
              .then(() => loadRequests().then(setRequests))
              .then(() => {
                useToast({ title: 'Status moved', description: `That request now reads ${status}.` });
              });
          }}
        >
          <select className="rounded-sm border border-input bg-card p-2 text-sm w-1/3" name="request_id">
            {requests.map((row) => <option key={row.id} value={row.id}>{optionLabel(row)} — {row.status}</option>)}
          </select>
          <select className="rounded-sm border border-input bg-card p-2 text-sm" name="status" value="reviewing">
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" type="submit">
            Move request
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminRequestDesk;

import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { stripeConnectStatus, stripeConnectBegin, stripeConnectDisconnect, stripeSaveFeePercent } from '@/lib/stripeConnect';
import { readFields } from '@/lib/formFields';

const FEE_OPTIONS = ['0', '5', '8', '10', '12', '15', '20'];

const StripeConnectPanel = () => {
  const [state, setState] = useState<any>({ connected: false, accountLabel: '', feePercent: 12, configured: false, error: '' });
  useEffect(() => {
    stripeConnectStatus().then(setState);
  }, []);

  const openConnectForm = () => {
    return (
      <form
        className="flex items-center gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          stripeConnectBegin().then((result) => {
            if (!result.url) {
              useToast({ title: 'Stripe did not start', description: result.error, isDestructive: true });
              return;
            }
            window.open(result.url, '_stripe_connect', 'width=620,height=720');
            useToast({
              title: 'Stripe login opened',
              description: 'Finish it in that tab — the site catches the return itself.',
            });
            setState({ ...state, openedUrl: result.url });
          });
        }}
      >
        <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" type="submit">
          Log in with Stripe
        </button>
      </form>
    );
  };

  const disconnectForm = () => {
    return (
      <form
        className="flex items-center gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          stripeConnectDisconnect().then((result) => {
            if (result.error) {
              useToast({ title: 'Disconnect failed', description: result.error, isDestructive: true });
              return;
            }
            stripeConnectStatus().then(setState);
            useToast({ title: 'Stripe disconnected', description: 'No card page can be opened any more.' });
          });
        }}
      >
        <button className="rounded-sm border border-input px-3 py-2 text-sm text-muted-foreground" type="submit">
          Disconnect Stripe
        </button>
      </form>
    );
  };

  const feeForm = () => {
    return (
      <form
        className="flex items-center gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const feePercent = Number(readFields(event).fee_percent?.value ?? '');
          stripeSaveFeePercent(feePercent).then((result) => {
            if (result.error) {
              useToast({ title: 'Not saved', description: result.error, isDestructive: true });
              return;
            }
            stripeConnectStatus().then(setState);
            useToast({ title: 'Fee note saved', description: `The desk now shows ${feePercent}% kept by Stripe.` });
          });
        }}
      >
        <select className="rounded-sm border border-input bg-card p-2 text-sm" name="fee_percent">
          {FEE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              Stripe keeps {option}%
            </option>
          ))}
        </select>
        <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" type="submit">
          Save the fee note
        </button>
      </form>
    );
  };

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex items-baseline justify-between gap-3 pb-2 border-b border-border">
        <div className="font-display text-xl text-foreground">Stripe connection</div>
        <button
          className="rounded-sm border border-input px-3 py-2 text-sm text-muted-foreground"
          type="button"
          onClick={(event) => stripeConnectStatus().then(setState)}
        >
          Check again
        </button>
      </div>
      <div
        className={`rounded-md border p-4 ${state.connected ? 'border-secondary bg-secondary/10' : 'border-input bg-card'}`}
      >
        <div className="flex flex-col gap-2">
          <div className="text-xs uppercase tracking-widest text-primary">
            {state.connected ? 'Connected' : state.configured ? 'Not connected' : 'Keys not configured'}
          </div>
          <div className="text-sm text-muted-foreground">
            {state.connected
              ? `Card charges land in ${state.accountLabel}. The desk still has to confirm every amount.`
              : 'Nobody can be charged through Stripe until the owner logs in with Stripe here.'}
          </div>
          {!state.configured && (
            <div className="text-sm text-destructive">
              Set STRIPE_CLIENT_ID, STRIPE_CLIENT_SECRET and NWW_STRIPE_REDIRECT_URI as edge-function secrets first.
            </div>
          )}
          {state.error && <div className="text-sm text-destructive">{state.error}</div>}
        </div>
      </div>
      <div className="rounded-md border border-border bg-popover p-5">
        <div className="flex flex-col gap-2 pb-2">
          <div className="text-xs uppercase tracking-widest text-primary">
            Connect with the owner's Stripe account
          </div>
          <div className="text-sm text-muted-foreground">
            This opens Stripe's own sign-in page in a new tab. The site never sees your Stripe password, and the
            access token stays on the server — the browser only ever holds a public key.
          </div>
        </div>
        {openConnectForm()}
        {state.openedUrl && (
          <div className="pt-2 text-xs text-muted-foreground break-all">
            Popup blocked? Open this address yourself:{' '}
            <span className="font-mono">{state.openedUrl}</span>
          </div>
        )}
      </div>
      <div className="rounded-md border border-border bg-popover p-5">
        <div className="text-xs uppercase tracking-widest text-primary pb-2">
          What Stripe keeps
        </div>
        {feeForm()}
      </div>
      {state.connected && disconnectForm()}
    </div>
  );
};

export default StripeConnectPanel;

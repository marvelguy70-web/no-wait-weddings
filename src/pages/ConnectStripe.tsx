import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { stripeConnectComplete, stripeConnectStatus } from '@/lib/stripeConnect';

const ConnectStripe = () => {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code') ?? '';
  const state = params.get('state') ?? '';
  const stripeError = params.get('error') ?? '';
  const [outcome, setOutcome] = useState(code ? 'working' : 'waiting');

  useEffect(() => {
    if (!code) return;
    stripeConnectComplete(code, state).then((result) => {
      if (result.error) {
        setOutcome('failed');
        useToast({ title: 'Stripe did not connect', description: result.error, isDestructive: true });
        return;
      }
      setOutcome('connected');
      useToast({ title: 'Stripe connected', description: 'The desk now gates every amount.' });
    });
  }, []);

  const backToPanel = () => {
    window.location.pathname = '/admin';
  };

  if (stripeError) {
    return (
      <div className="flex flex-col gap-6 p-10 max-w-2xl mx-auto">
        <div className="rounded-md border border-destructive bg-destructive/10 p-5">
          <div className="text-xs uppercase tracking-widest text-destructive">
            Stripe login cancelled
          </div>
          <div className="text-sm text-muted-foreground pt-2">
            Nothing changed. No account is connected, so no card charge can be made.
          </div>
        </div>
        <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" onClick={backToPanel} type="button">
          Back to the studio panel
        </button>
      </div>
    );
  }

  if (outcome === 'connected') {
    return (
      <div className="flex flex-col gap-6 p-10 max-w-2xl mx-auto">
        <div className="rounded-md border border-secondary bg-secondary/10 p-5">
          <div className="text-xs uppercase tracking-widest text-secondary">
            Stripe is connected
          </div>
          <div className="text-sm text-muted-foreground pt-2">
            Charges now land through that account, but the desk still confirms or denies every amount before a card
            page exists. Close this tab and keep the panel open.
          </div>
        </div>
        <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" onClick={backToPanel} type="button">
          Back to the studio panel
        </button>
      </div>
    );
  }

  if (outcome === 'failed') {
    return (
      <div className="flex flex-col gap-6 p-10 max-w-2xl mx-auto">
        <div className="rounded-md border border-destructive bg-destructive/10 p-5">
          <div className="text-xs uppercase tracking-widest text-destructive">
            Connection refused
          </div>
          <div className="text-sm text-muted-foreground pt-2">
            Stripe sent a code we could not trade for an account. Start the login-with-Stripe button again from the
            panel.
          </div>
        </div>
        <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" onClick={backToPanel} type="button">
          Back to the studio panel
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-10 max-w-2xl mx-auto">
      <div className="rounded-md border border-input bg-card p-5">
        <div className="text-xs uppercase tracking-widest text-primary">
          Waiting for Stripe
        </div>
        <div className="text-sm text-muted-foreground pt-2">
          Finish the sign-in on Stripe's page. When it bounces back here the site records the connection by itself —
          if the address bar shows this page with no parameters, close it and run the button again.
        </div>
      </div>
      <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" onClick={backToPanel} type="button">
        Back to the studio panel
      </button>
    </div>
  );
};

export default ConnectStripe;

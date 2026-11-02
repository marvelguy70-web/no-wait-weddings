import { useEffect, useState } from 'react';
import { Login } from '@/pages/Login';
import { ResetPassword } from '@/pages/ResetPassword';
import AdminSettingsForm from '@/components/nww/AdminSettingsForm';
import AdminTiersForm from '@/components/nww/AdminTiersForm';
import AdminRequestDesk from '@/components/nww/AdminRequestDesk';
import ChargeReviewDesk from '@/components/nww/ChargeReviewDesk';
import StripeConnectPanel from '@/components/nww/StripeConnectPanel';
import { supabase } from '@/integrations/supabase/client';
import { onAuthEvent } from '@/lib/authEvents';
import { refreshSettings, saveSettings } from '@/lib/nwwConfig';

export const Admin = () => {
  const [gate, setGate] = useState('checking');

  useEffect(() => {
    const check = () => {
      Promise.all([refreshSettings(), supabase.auth.getUser()]).then(([settings, userResult]) => {
        const email = String(userResult?.data?.user?.email ?? '');
        if (!email) {
          setGate('anon');
          return;
        }
        if (!String(settings.adminEmail)) {
          saveSettings({ admin_email: email }).then(() => setGate('owner'));
          return;
        }
        setGate(email.toLowerCase() === String(settings.adminEmail).toLowerCase() ? 'owner' : 'pending');
      });
    };

    const unsubscribe = onAuthEvent((eventName) => {
      if (eventName === 'PASSWORD_RECOVERY') setGate('recovery');
      if (eventName === 'SIGNED_OUT') setGate('anon');
      if (eventName === 'SIGNED_IN') check();
    });

    check();

    return unsubscribe;
  }, []);

  const signOutForm = () => {
    return (
      <form
        className="flex items-center gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          supabase.auth.signOut().then(() => setGate('anon'));
        }}
      >
        <button className="rounded-sm border border-input px-3 py-2 text-sm text-muted-foreground" type="submit">
          Sign out of the studio panel
        </button>
      </form>
    );
  };

  if (gate === 'recovery') {
    return (
      <div className="grid min-h-screen items-center">
        <ResetPassword />
      </div>
    );
  }

  if (gate === 'checking') {
    return (
      <div className="grid min-h-screen items-center p-8">
        <div className="text-sm text-muted-foreground">
          Checking the studio ledger against your account — refresh if this page has been open for a while.
        </div>
      </div>
    );
  }

  if (gate === 'anon') {
    return (
      <div className="grid min-h-screen items-center gap-10 p-8">
        <div className="flex flex-col gap-2">
          <div className="text-xs uppercase tracking-widest text-primary">
            Studio control panel
          </div>
          <div className="font-display text-2xl text-foreground">
            Owner sign-in required.
          </div>
          <div className="text-sm text-muted-foreground">
            The public site stays public — this panel only unlocks for the account the owner lists as the admin email.
          </div>
        </div>
        <Login />
      </div>
    );
  }

  if (gate === 'pending') {
    return (
      <div className="flex flex-col gap-6 p-10 max-w-2xl mx-auto">
        <div className="rounded-md border border-destructive bg-destructive/10 p-6">
          <div className="text-xs uppercase tracking-widest text-destructive">
            Access on hold
          </div>
          <div className="text-sm text-muted-foreground pt-3">
            You signed in, but this account is not the one the owner set as the admin email. Ask the owner to update the
            admin account email field, then sign in again.
          </div>
        </div>
        {signOutForm()}
      </div>
    );
  }

  return (
    <div className="grid w-full min-h-screen items-center gap-0 p-8">
      <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <img alt="No Wait Weddings logo mark" className="h-6 w-6" src="/assets/logo.svg" />
          <div className="font-display text-xl text-foreground">
            Studio control panel
          </div>
        </div>
        <div className="text-xs uppercase tracking-widest text-muted-foreground">
          Inquiry email, payment links, provider choice, package prices and the request desk
        </div>
      </div>
      <AdminSettingsForm />
      <AdminTiersForm />
      <StripeConnectPanel />
      <ChargeReviewDesk />
      <AdminRequestDesk />
      <div className="flex items-center justify-between gap-4 pt-6 border-t border-border">
        <div className="text-sm text-muted-foreground">
          Card charges run through Stripe Connect. Log in with Stripe above, then confirm or deny each amount below —
          nothing reaches a card until you do.
        </div>
        {signOutForm()}
      </div>
    </div>
  );
};

export default Admin;

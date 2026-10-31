import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/integrations/supabase/client';

export const ResetPassword = () => {
  return (
    <div className="flex flex-col gap-6 p-10 max-w-md mx-auto">
      <div className="flex flex-col gap-2">
        <div className="text-xs uppercase tracking-widest text-primary">
          Password update
        </div>
        <div className="font-display text-2xl text-foreground leading-tight">
          Set a new password for your studio account.
        </div>
        <div className="text-sm text-muted-foreground">
          We sent you a recovery link. Enter the new password below and the control panel reopens on the same account.
        </div>
      </div>
      <Auth
        supabaseClient={supabase}
        redirectTo={new URL('/auth/callback', window.location.origin).href}
        providers={[]}
        appearance={{ theme: ThemeSupa }}
        theme="dark"
        style={{ width: '340px', border: '1px solid hsl(288 24% 26%)', borderRadius: '10px' }}
        className="mt-4"
      />
    </div>
  );
};

export default ResetPassword;

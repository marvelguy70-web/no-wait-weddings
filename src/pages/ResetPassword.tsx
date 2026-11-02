import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { readFields } from '@/lib/formFields';
import { describeAuthError } from '@/lib/authEvents';

const FIELD_INPUT = 'rounded-sm border border-input bg-popover w-full px-3 py-2 text-sm';

export const ResetPassword = () => {
  const applyNewPassword = (email: string, currentPassword: string, nextPassword: string) => {
    supabase.auth.getUser().then((current) => {
      if (!current?.data?.user) {
        return supabase.auth.signInWithPassword({ email, password: currentPassword });
      }
      return { data: current.data, error: current.error };
    }).then((signedIn) => {
      const signInError = signedIn?.error;
      if (signInError) {
        useToast({
          title: 'Sign-in problem',
          description: describeAuthError(signInError.code, signInError.message ?? 'sign-in failed'),
          isDestructive: true,
        });
        return;
      }
      supabase.auth.updateUser({ password: nextPassword }).then((updated) => {
        const updateError = updated?.error;
        if (!updateError) {
          useToast({
            title: 'Password updated',
            description: 'The control panel reopens on the same account.',
          });
          return;
        }
        useToast({
          title: 'Could not update the password',
          description: describeAuthError(updateError.code, updateError.message ?? 'password update failed'),
          isDestructive: true,
        });
      });
    });
  };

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
          We sent you a recovery link. Enter the account email, the password you last used, and the new password you
          want — the recovery link returns to this screen at the panel address, so the panel reopens on the same account.
        </div>
      </div>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const elements = readFields(event);
          const email = elements.email?.value ?? '';
          const currentPassword = elements.current_password?.value ?? '';
          const nextPassword = elements.new_password?.value ?? '';
          if (!email || !nextPassword) {
            useToast({
              title: 'Password update needs more',
              description: 'Add the account email and the new password you want.',
              isDestructive: true,
            });
            return;
          }
          applyNewPassword(email, currentPassword, nextPassword);
        }}
      >
        <div className="grid gap-3 md:grid-cols-3">
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Account email</div>
            <input className={FIELD_INPUT} name="email" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Password you last used</div>
            <input className={FIELD_INPUT} name="current_password" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">New password</div>
            <input className={FIELD_INPUT} name="new_password" />
          </div>
        </div>
        <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" type="submit">
          Update my password
        </button>
      </form>
    </div>
  );
};

export default ResetPassword;

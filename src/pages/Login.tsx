import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { absoluteCallbackPath, describeAuthError } from '@/lib/authEvents';
import { readFields } from '@/lib/formFields';

const FIELD_INPUT = 'rounded-sm border border-input bg-popover w-full px-3 py-2 text-sm';

const CALLBACK_URL = () => new URL(absoluteCallbackPath, window.location.origin).href;

export const Login = () => {
  return (
    <div className="flex flex-col gap-6 p-10 max-w-md mx-auto">
      <div className="flex flex-col gap-2">
        <div className="text-xs uppercase tracking-widest text-primary">
          Studio sign-in
        </div>
        <div className="font-display text-2xl text-foreground leading-tight">
          Sign in to open the control panel.
        </div>
        <div className="text-sm text-muted-foreground">
          Use the account the owner set as the admin email. The first account to sign in claims that slot, after which only
          that email may manage the panel.
        </div>
      </div>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const elements = readFields(event);
          const email = elements.email?.value ?? '';
          const password = elements.password?.value ?? '';
          if (!email || !password) {
            useToast({
              title: 'Sign-in needs both',
              description: 'Enter the account email and the password that goes with it.',
              isDestructive: true,
            });
            return;
          }
          supabase.auth.signInWithPassword({ email, password }).then((result) => {
            const error = result?.error;
            if (!error) {
              useToast({ title: 'Signed in', description: 'Opening the control panel for this account.' });
              return;
            }
            useToast({
              title: 'Sign-in problem',
              description: describeAuthError(error.code, error.message ?? 'sign-in failed'),
              isDestructive: true,
            });
          });
        }}
      >
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Studio account email</div>
            <input className={FIELD_INPUT} name="email" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Password</div>
            <input className={FIELD_INPUT} name="password" />
          </div>
        </div>
        <button className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground font-medium" type="submit">
          Sign in
        </button>
      </form>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const elements = readFields(event);
          const email = elements.email?.value ?? '';
          const password = elements.password?.value ?? '';
          if (!email || !password) {
            useToast({
              title: 'Account creation needs both',
              description: 'Enter the email you want to sign up with and the password you will reuse on every visit.',
              isDestructive: true,
            });
            return;
          }
          supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: CALLBACK_URL() },
          }).then((result) => {
            const error = result?.error;
            if (!error) {
              useToast({
                title: 'Account created',
                description: 'If the studio requires email confirmation, open the link we just sent to finish signing in — it returns here.',
              });
              return;
            }
            useToast({
              title: 'Could not create the account',
              description: describeAuthError(error.code, error.message ?? 'account creation failed'),
              isDestructive: true,
            });
          });
        }}
      >
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Email to sign up with</div>
            <input className={FIELD_INPUT} name="email" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Password</div>
            <input className={FIELD_INPUT} name="password" />
          </div>
        </div>
        <div className="text-xs text-muted-foreground">
          The confirmation link returns to this browser at the panel address, so the same tab reopens on the account you
          just created.
        </div>
        <button className="rounded-sm border border-input px-4 py-2 text-sm text-muted-foreground font-medium" type="submit">
          Create my studio account
        </button>
      </form>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const email = readFields(event).email?.value ?? '';
          if (!email) {
            useToast({
              title: 'Recovery link needs the email',
              description: 'Enter the account email we should send the recovery link to.',
              isDestructive: true,
            });
            return;
          }
          supabase.auth.resetPasswordForEmail(email, {
            redirectTo: new URL('/reset-password', window.location.origin).href,
          }).then((result) => {
            const error = result?.error;
            if (!error) {
              useToast({
                title: 'Recovery link sent',
                description: 'Open the link we just sent — it lands on the password update screen in this browser.',
              });
              return;
            }
            useToast({
              title: 'Could not send the recovery link',
              description: describeAuthError(error.code, error.message ?? 'recovery request failed'),
              isDestructive: true,
            });
          });
        }}
      >
        <div className="flex flex-col gap-2">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Account email (recovery link)</div>
          <input className={FIELD_INPUT} name="email" />
        </div>
        <button className="rounded-sm border border-input px-4 py-2 text-sm text-muted-foreground font-medium" type="submit">
          Send me a reset link
        </button>
      </form>
    </div>
  );
};

export default Login;

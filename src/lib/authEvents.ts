import { supabase } from '@/integrations/supabase/client';

export const onAuthEvent = (handler: (eventName: string) => void): (() => void) => {
  const { data } = supabase.auth.onAuthStateChange((eventName, _session) => handler(eventName));
  return () => data.subscription.unsubscribe();
};

export const absoluteCallbackPath = '/auth/callback';

const AUTH_ERROR_HINTS: Record<string, string> = {
  EmailNotConfirmedError: 'That account still needs its confirmation link opened. Use the create-my-account tab and follow the link we send.',
  EmailConfirmAction: 'That account still needs its confirmation link opened. Use the create-my-account tab and follow the link we send.',
  InvalidCredentials: 'The email and password pair did not match an account. Try the create-my-account tab if you have not signed up yet.',
  auth_email_taken: 'That email already belongs to another account — sign in with the password you created it with.',
  auth_email_taken_unconfirmed: 'A sign-up link for that email is still waiting in the inbox; open it instead of signing up again.',
};

export const describeAuthError = (code: string | undefined, message: string): string => {
  const key = String(code ?? '');
  const hint = AUTH_ERROR_HINTS[key] ?? AUTH_ERROR_HINTS[key.toLowerCase()];
  return hint ? `${message} ${hint}` : message;
};

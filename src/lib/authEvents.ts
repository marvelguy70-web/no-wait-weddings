import { supabase } from '@/integrations/supabase/client';

export const onAuthEvent = (handler: (eventName: string) => void): (() => void) => {
  const { data } = supabase.auth.onAuthStateChange((eventName, _session) => handler(eventName));
  return () => data.subscription.unsubscribe();
};

export const absoluteCallbackPath = '/auth/callback';

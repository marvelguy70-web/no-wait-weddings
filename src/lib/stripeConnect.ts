import { supabase } from '@/integrations/supabase/client';

export interface StripeStatus {
  connected: boolean;
  accountLabel: string;
  feePercent: number;
  paymentNote: string;
  publishableKey: string;
  configured: boolean;
  error: string;
}

const decodeStatus = (payload: any): StripeStatus => ({
  connected: Boolean(payload?.connected),
  accountLabel: payload?.account_label ?? '',
  feePercent: Number(payload?.fee_percent ?? 0),
  paymentNote: payload?.payment_note ?? '',
  publishableKey: payload?.publishable_key ?? '',
  configured: Boolean(payload?.connect_configured),
  error: payload?.error ?? '',
});

const runConnect = (body: any) => {
  return supabase.functions
    .invoke('stripe-connect', { body })
    .then((response) => {
      const data = response.data ?? {};
      if (response.error) return { data: { error: String(response.error) } };
      return { data };
    });
};

export const stripeConnectStatus = () =>
  runConnect({ action: 'status' }).then((response) => decodeStatus(response.data));

export const stripeConnectBegin = () =>
  runConnect({ action: 'begin' }).then((response) => {
    const data = response.data ?? {};
    return { url: data.url ?? '', error: data.error ?? '' };
  });

export const stripeConnectComplete = (code: string, state: string) =>
  runConnect({ action: 'complete', code, state }).then((response) => {
    const data = response.data ?? {};
    return { connected: Boolean(data.connected), error: data.error ?? '' };
  });

export const stripeConnectDisconnect = () =>
  runConnect({ action: 'disconnect' }).then((response) => {
    const data = response.data ?? {};
    return { connected: Boolean(data.connected), error: data.error ?? '' };
  });

export const stripeSaveFeePercent = (feePercent: number) =>
  runConnect({ action: 'fee_percent', fee_percent: feePercent }).then((response) => {
    const data = response.data ?? {};
    return { saved: Boolean(data.saved), error: data.error ?? '' };
  });

// Hands back Stripe's own hosted payment page for an approved amount. Only the
// publishable-key-level details ever come to the browser; the charge itself is
// created server-side.
export const stripeChargePrepare = (requestId: string) =>
  supabase.functions
    .invoke('stripe-charge', {
      body: {
        action: 'prepare',
        request_id: requestId,
        site_url: window.location.origin,
      },
    })
    .then((response) => {
      const data = response.data ?? {};
      if (response.error) return { error: String(response.error) };
      return {
        url: data.url ?? '',
        amountCents: Number(data.amount_cents ?? 0),
        feePercent: Number(data.fee_percent ?? 0),
        error: data.error ?? '',
      };
    });

export const stripeChargeFinalize = (requestId: string) =>
  supabase.functions
    .invoke('stripe-charge', { body: { action: 'finalize', request_id: requestId } })
    .then((response) => {
      const data = response.data ?? {};
      if (response.error) return { error: String(response.error) };
      return { chargeState: data.charge_state ?? '', status: data.status ?? '', error: data.error ?? '' };
    });

export const CHARGE_LABELS: Record<string, string> = {
  awaiting_review: 'waiting for your yes or no',
  declined: 'you said no',
  approved: 'confirmed — ready to send to the card',
  checkout_ready: 'card charge page is live',
  charged: 'card charge went through',
  cancelled: 'card charge cancelled',
};

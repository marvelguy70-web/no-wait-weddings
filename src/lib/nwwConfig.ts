import { supabase } from '@/integrations/supabase/client';

export const SETTINGS_ID = '11111111-1111-1111-1111-111111111111';

export type ProviderKey = 'cashapp' | 'paypal' | 'venmo' | 'stripe';

export const PROVIDER_META: Record<ProviderKey, { label: string; blurb: string; color: string }> = {
  cashapp: { label: 'Cash App', blurb: 'Pay straight to our Cash App wallet', color: '#FF6D3B' },
  paypal: { label: 'PayPal', blurb: 'Pay through our PayPal handle', color: '#3E7CFF' },
  venmo: { label: 'Venmo', blurb: 'Send it on Venmo', color: '#22CFCB' },
  stripe: { label: 'Stripe', blurb: 'Stripe card charge — the desk confirms the amount first', color: '#6E5BFF' },
};

export const PROVIDER_ORDER: ProviderKey[] = ['stripe'];

export const SETTINGS_FIELDS: Record<string, string> = {
  contact_email: 'Inquiry email — every inquiry and request lands here',
  admin_email: 'Admin account email (the one signed-in account that may manage this panel)',
  cashapp_url: 'Cash App payment link',
  paypal_url: 'PayPal payment link',
  venmo_url: 'Venmo payment link',
  stripe_url: 'Stripe payment-link URL (optional, paste a link from the Stripe dashboard)',
  primary_provider: 'Default payment provider shown first at checkout',
  enabled_providers: 'Accepted providers (comma separated: cashapp, paypal, venmo, stripe)',
  payment_window_note: 'Payment timing note shown on the checkout tab',
};

export const TIER_FIELDS: Record<string, string> = {
  label: 'Package name',
  price: 'Price (USD)',
  tagline: 'One-line pitch',
  includes: 'What is included (one item per line)',
  lead_time: 'Booking / payment lead time',
};

export type Settings = {
  contactEmail: string;
  adminEmail: string;
  primaryProvider: ProviderKey;
  enabledProviders: ProviderKey[];
  paymentWindowNote: string;
  links: Record<ProviderKey, string>;
};

export type Tier = {
  tierKey: string;
  label: string;
  price: number;
  isAddon: boolean;
  tagline: string;
  includes: string[];
  leadTime: string;
  sort: number;
};

export type RequestRow = {
  id: string;
  kind: string;
  status: string;
  couple_name: string;
  contact_email: string;
  contact_phone: string;
  wedding_date: string | null;
  venue: string;
  city_state: string;
  guest_count: number | null;
  tier_key: string;
  requested_amount: number | null;
  payment_method: string;
  charge_decision: string;
  charge_state: string;
  stripe_session_id: string;
  details: string;
  created_at: string;
};

export const REQUEST_LABELS: Record<string, string> = {
  booking: 'Booked / scheduled',
  payment: 'Payment pledged',
  late_hire: 'Last-minute hire',
  price_accommodation: 'Price accommodation',
  inquiry: 'Inquiry email',
};

const FALLBACK_SETTINGS: Settings = {
  contactEmail: 'bookings@nowaitweddings.com',
  adminEmail: '',
  primaryProvider: 'stripe',
  enabledProviders: ['stripe'],
  paymentWindowNote: 'We collect payment 1-2 weeks ahead of the wedding day unless we agree on different pay times.',
  links: { cashapp: '', paypal: '', venmo: '', stripe: '' },
};

const normalizeProvider = (raw: string | null | undefined): ProviderKey => {
  const v = (raw ?? '').toLowerCase().trim();
  return PROVIDER_ORDER.includes(v as ProviderKey) ? v as ProviderKey : 'stripe';
};

export const loadSettings = async (): Promise<Settings> => {
  const { data: rows } = await supabase.from('nww_settings').select('*').limit(1);
  if (!rows?.[0]) return FALLBACK_SETTINGS;
  const r = rows[0];
  const enabled = String(r.enabled_providers ?? '')
    .split(',')
    .map((s) => normalizeProvider(s))
    .filter((p, i, arr) => PROVIDER_ORDER.includes(p) && arr.indexOf(p) === i);
  return {
    contactEmail: (r.contact_email ?? FALLBACK_SETTINGS.contactEmail) as string,
    adminEmail: (r.admin_email ?? '') as string,
    primaryProvider: normalizeProvider(r.primary_provider),
    enabledProviders: enabled.length ? enabled : ['stripe'],
    paymentWindowNote: (r.payment_window_note ?? FALLBACK_SETTINGS.paymentWindowNote) as string,
    links: {
      cashapp: (r.cashapp_url ?? '') as string,
      paypal: (r.paypal_url ?? '') as string,
      venmo: (r.venmo_url ?? '') as string,
      stripe: (r.stripe_url ?? '') as string,
    },
  };
};

let cachedSettings: Promise<Settings> | null = null;
let cachedTiers: Promise<Tier[]> | null = null;

export const getCachedSettings = () => {
  if (!cachedSettings) cachedSettings = loadSettings();
  return cachedSettings;
};

export const getCachedTiers = () => {
  if (!cachedTiers) cachedTiers = loadTiers();
  return cachedTiers;
};

export const refreshTiers = () => {
  cachedTiers = loadTiers();
  return cachedTiers;
};

export const refreshSettings = () => {
  cachedSettings = loadSettings();
  return cachedSettings;
};

export const saveSettings = async (patch: Record<string, string>) => {
  await supabase.from('nww_settings')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', SETTINGS_ID);
};

export const loadTiers = async (): Promise<Tier[]> => {
  const { data: rows } = await supabase.from('nww_tiers').select('*').order('sort_order', { ascending: true });
  if (!rows) return [];
  return rows.map((r) => ({
    tierKey: r.tier_key,
    label: r.label,
    price: Number(r.price ?? 0),
    isAddon: Boolean(r.is_addon),
    tagline: (r.tagline ?? '') as string,
    includes: String(r.includes ?? '').split(/(?:\\n|\r?\n)/).map((s) => s.trim()).filter((s) => s.length),
    leadTime: (r.lead_time ?? '') as string,
    sort: Number(r.sort_order ?? 0),
  }));
};

export const saveTier = async (tierKey: string, patch: Record<string, unknown>) => {
  await supabase.from('nww_tiers').update(patch).eq('tier_key', tierKey);
};

export const loadRequests = async (): Promise<RequestRow[]> => {
  const { data } = await supabase.from('nww_requests')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(120);
  return (data ?? []) as RequestRow[];
};

export const setRequestStatus = async (id: string, status: string) => {
  await supabase.from('nww_requests').update({ status }).eq('id', id);
};

export const setChargeDecision = async (id: string, decision: 'confirm' | 'deny') => {
  await supabase.from('nww_requests')
    .update({
      charge_decision: decision === 'confirm' ? 'confirmed' : 'declined',
      charge_state: decision === 'confirm' ? 'approved' : 'declined',
      charge_reviewed_at: new Date().toISOString(),
    })
    .eq('id', id);
};

export const submitRequest = async (kind: string, fields: Record<string, unknown>) => {
  const payload = { kind, created_at: new Date().toISOString(), ...fields };
  const { error } = await supabase.from('nww_requests').insert(payload);
  return error ? String(error.message ?? 'could not save') : null;
};

export const REQUEST_KINDS = Object.keys(REQUEST_LABELS);

export const formatUsd = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export const PACKAGE_KEYS = ['base', 'top'];

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

const restHeaders = {
  apikey: SERVICE_ROLE_KEY,
  Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
  'Content-Type': 'application/json',
}

// The browser hands over its Supabase access token. We decode it only to learn
// which signed-in user is calling (so we know whose rows we may write) and to
// reject anonymous callers. The token is never used downstream.
export function callerClaims(authorization: string | null): string | null {
  const bearer = (authorization ?? '').replace(/^Bearer\s+/i, '')
  const parts = bearer.split('.')
  if (parts.length < 2) return null
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    if (!payload.sub) return null
    if (payload.role === 'anon' || payload.role === 'unauthenticated') return null
    if (payload.exp && Number(payload.exp) * 1000 < Date.now()) return null
    return payload.sub
  } catch {
    return null
  }
}

// The site runs with at most one connected Stripe account. Whichever signed-in
// user finished the log-in-with-Stripe dance owns that row.
export async function readConnectedStripeSecret(): Promise<Record<string, unknown>> {
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/nww_stripe_secret?access_token=neq.&limit=1`,
    { headers: restHeaders },
  )
  if (!response.ok) {
    console.error('[stripe] could not read stored token', { status: response.status })
    return {}
  }
  const rows = await response.json()
  return rows?.[0] ?? {}
}

export async function writeStripeSecret(userId: string, values: Record<string, unknown>) {
  const existing = await readStripeSecretByUser(userId)
  const response = await fetch(
    existing?.user_id
      ? `${SUPABASE_URL}/rest/v1/nww_stripe_secret?user_id=eq.${userId}`
      : `${SUPABASE_URL}/rest/v1/nww_stripe_secret`,
    {
      method: existing?.user_id ? 'PATCH' : 'POST',
      headers: restHeaders,
      body: JSON.stringify([existing?.user_id ? values : { user_id: userId, ...values }]),
    },
  )
  console.log('[stripe] stored-token write status', { status: response.status })
}

async function readStripeSecretByUser(userId: string): Promise<Record<string, unknown>> {
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/nww_stripe_secret?user_id=eq.${userId}`,
    { headers: restHeaders },
  )
  if (!response.ok) return {}
  const rows = await response.json()
  return rows?.[0] ?? {}
}

export async function readConnectedStripeSettings(): Promise<Record<string, unknown>> {
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/nww_stripe_public?connected=eq.true&limit=1`,
    { headers: restHeaders },
  )
  if (!response.ok) return {}
  const rows = await response.json()
  return rows?.[0] ?? {}
}

export async function writeStripeSettings(userId: string, values: Record<string, unknown>) {
  const existing = await readStripeSettingsByUser(userId)
  const response = await fetch(
    existing?.user_id
      ? `${SUPABASE_URL}/rest/v1/nww_stripe_public?user_id=eq.${userId}`
      : `${SUPABASE_URL}/rest/v1/nww_stripe_public`,
    {
      method: existing?.user_id ? 'PATCH' : 'POST',
      headers: restHeaders,
      body: JSON.stringify([existing?.user_id ? values : { user_id: userId, ...values }]),
    },
  )
  console.log('[stripe] settings write status', { status: response.status })
}

async function readStripeSettingsByUser(userId: string): Promise<Record<string, unknown>> {
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/nww_stripe_public?user_id=eq.${userId}`,
    { headers: restHeaders },
  )
  if (!response.ok) return {}
  const rows = await response.json()
  return rows?.[0] ?? {}
}

export async function readStripeRequest(requestId: string): Promise<Record<string, unknown>> {
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/nww_requests?id=eq.${requestId}`,
    { headers: restHeaders },
  )
  if (!response.ok) return {}
  const rows = await response.json()
  return rows?.[0] ?? {}
}

export async function writeStripeRequest(requestId: string, values: Record<string, unknown>) {
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/nww_requests?id=eq.${requestId}`,
    { method: 'PATCH', headers: restHeaders, body: JSON.stringify([values]) },
  )
  console.log('[stripe] request write status', { status: response.status })
}

// Stripe's API takes form-encoded bodies.
export async function stripeApi(
  method: 'GET' | 'POST',
  path: string,
  accessToken: string,
  form: Record<string, string> = {},
): Promise<Record<string, unknown>> {
  const response = await fetch(
    `https://api.stripe.com/v1/${path}`,
    {
      method,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: method === 'POST' ? new URLSearchParams(form) : undefined,
    },
  )
  const status = response.status
  console.log('[stripe] api status', { path, status })
  if (!response.ok) {
    const detail = await response.json()
    return { __error: String(detail?.error?.message ?? detail?.error ?? `Stripe refused (HTTP ${status})`) }
  }
  return await response.json()
}

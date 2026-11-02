import { serve } from 'https://deno.land/std@0.190.0/http/server.ts'
import { corsHeaders, callerClaims, readStripeSecret, writeStripeSecret, readStripeSettings, writeStripeSettings } from '../_shared/nwwStripe.ts'

// Secrets (Project → Edge Functions → Manage Secrets):
// STRIPE_CLIENT_ID, STRIPE_CLIENT_SECRET, NWW_STRIPE_REDIRECT_URI
const STRIPE_CLIENT_ID = Deno.env.get('STRIPE_CLIENT_ID') ?? ''
const STRIPE_CLIENT_SECRET = Deno.env.get('STRIPE_CLIENT_SECRET') ?? ''
const REDIRECT_URI = Deno.env.get('NWW_STRIPE_REDIRECT_URI') ?? ''

const json = (payload: unknown, status = 200) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  console.log('[stripe-connect] request received', { method: req.method })

  const userId = callerClaims(req.headers.get('Authorization'))
  if (!userId) {
    console.error('[stripe-connect] rejected: no signed-in caller')
    return new Response('Unauthorized', { status: 401, headers: corsHeaders })
  }

  let body: Record<string, unknown> = {}
  try {
    body = await req.json()
  } catch {
    body = {}
  }
  const action = String(body.action ?? 'status')

  try {
    if (action === 'begin') {
      if (!STRIPE_CLIENT_ID || !REDIRECT_URI) {
        console.error('[stripe-connect] missing STRIPE_CLIENT_ID or NWW_STRIPE_REDIRECT_URI')
        return json({ error: 'Stripe keys are not configured yet.' }, 400)
      }
      const already = await readConnectedStripeSecret()
      if (already?.user_id && already.user_id !== userId) {
        console.error('[stripe-connect] another account is already connected')
        return json({ error: 'A Stripe account is already connected. Disconnect it first.' }, 400)
      }
      const url =
        `https://connect.stripe.com/oauth/authorize?response_type=code` +
        `&client_id=${encodeURIComponent(STRIPE_CLIENT_ID)}` +
        `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
        `&state=${encodeURIComponent(userId)}`
      console.log('[stripe-connect] authorize url handed to the browser')
      return json({ url })
    }

    if (action === 'complete') {
      const code = String(body.code ?? '')
      const state = String(body.state ?? '')
      if (!code || !STRIPE_CLIENT_SECRET) {
        console.error('[stripe-connect] missing code or client secret')
        return json({ error: 'Connect did not finish.' }, 400)
      }
      if (state !== userId) {
        console.error('[stripe-connect] state mismatch')
        return json({ error: 'Connect state did not match.' }, 400)
      }
      const tokenResponse = await fetch('https://connect.stripe.com/oauth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          client_secret: STRIPE_CLIENT_SECRET,
          code,
          redirect_uri: REDIRECT_URI,
        }),
      })
      const token = await tokenResponse.json()
      if (!token?.access_token || !token?.stripe_account_id) {
        console.error('[stripe-connect] token exchange failed', { status: tokenResponse.status })
        return json({ error: token?.error ?? 'Stripe did not return a token.' }, 400)
      }
      console.log('[stripe-connect] account connected', { account: token.stripe_account_id })
      await writeStripeSecret(userId, {
        stripe_account_id: token.stripe_account_id,
        access_token: token.access_token,
        refresh_token: token.refresh_token ?? '',
        scope: token.scope ?? '',
        stripe_publishable_key: token.stripe_publishable_key ?? '',
        saved_at: new Date().toISOString(),
      })
      await writeStripeSettings(userId, {
        connected: true,
        account_label: token.stripe_account_id,
        publishable_key: token.stripe_publishable_key ?? '',
        updated_at: new Date().toISOString(),
      })
      return json({ connected: true })
    }

    if (action === 'disconnect') {
      await writeStripeSecret(userId, {
        stripe_account_id: '',
        access_token: '',
        refresh_token: '',
        scope: '',
        stripe_publishable_key: '',
      })
      await writeStripeSettings(userId, { connected: false, updated_at: new Date().toISOString() })
      console.log('[stripe-connect] account disconnected')
      return json({ connected: false })
    }

    if (action === 'fee_percent') {
      const feePercent = Math.max(0, Math.min(100, Number(body.fee_percent ?? 0)))
      await writeStripeSettings(userId, { fee_percent: feePercent, updated_at: new Date().toISOString() })
      console.log('[stripe-connect] fee percent saved', { feePercent })
      return json({ saved: true })
    }

    const stored = await readConnectedStripeSecret()
    const settings = await readConnectedStripeSettings()
    console.log('[stripe-connect] status requested')
    return json({
      connected: Boolean(stored?.access_token),
      account_label: settings?.account_label ?? '',
      fee_percent: settings?.fee_percent ?? 0,
      payment_note: settings?.payment_note ?? '',
      publishable_key: settings?.publishable_key ?? '',
      connect_configured: Boolean(STRIPE_CLIENT_ID && STRIPE_CLIENT_SECRET && REDIRECT_URI),
    })
  } catch (error) {
    console.error('[stripe-connect] unexpected failure', { error: String(error) })
    return json({ error: 'Stripe connect could not complete.' }, 500)
  }
})

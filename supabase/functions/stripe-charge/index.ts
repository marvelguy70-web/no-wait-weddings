import { serve } from 'https://deno.land/std@0.190.0/http/server.ts'
import { corsHeaders, callerClaims, readConnectedStripeSecret, readConnectedStripeSettings, writeStripeSettings, readStripeRequest, writeStripeRequest, stripeApi } from '../_shared/nwwStripe.ts'

const json = (payload: unknown, status = 200) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  console.log('[stripe-charge] request received', { method: req.method })

  const userId = callerClaims(req.headers.get('Authorization'))
  if (!userId) {
    console.error('[stripe-charge] rejected: no signed-in caller')
    return new Response('Unauthorized', { status: 401, headers: corsHeaders })
  }

  let body: Record<string, unknown> = {}
  try {
    body = await req.json()
  } catch {
    body = {}
  }
  const action = String(body.action ?? 'status')
  const requestId = String(body.request_id ?? '')

  try {
    if (action === 'prepare') {
      const row = await readStripeRequest(requestId)
      if (!row) {
        console.error('[stripe-charge] unknown request')
        return json({ error: 'That request is not in the ledger.' }, 400)
      }
      if (row.charge_decision !== 'confirmed') {
        console.error('[stripe-charge] charge not approved', { decision: row.charge_decision })
        return json({ error: 'Nobody confirmed that amount, so nothing can be pushed.' }, 400)
      }
      const amount = Number(row.requested_amount ?? 0)
      if (amount <= 0) {
        console.error('[stripe-charge] no amount to push')
        return json({ error: 'That request has no amount to push.' }, 400)
      }
      const cents = Math.round(amount * 100)
      if (cents < 50 || cents > 1000000) {
        console.error('[stripe-charge] amount outside Stripe range', { cents })
        return json({ error: 'Stripe takes charges between $0.50 and $10,000.' }, 400)
      }
      const stored = await readConnectedStripeSecret()
      if (!stored?.access_token) {
        console.error('[stripe-charge] no connected account token')
        return json({ error: 'No Stripe account is connected yet.' }, 400)
      }
      const accessToken = String(stored.access_token)
      let settings = await readConnectedStripeSettings()
      const settingsOwner = String(settings?.user_id || userId)

      let productId = String(settings?.stripe_product_id ?? '')
      if (!productId) {
        const product = await stripeApi('POST', 'products', accessToken, {
          name: 'No Wait Weddings pledge',
        })
        if (product.__error) {
          console.error('[stripe-charge] could not create a product', { error: product.__error })
          return json({ error: product.__error }, 500)
        }
        productId = String(product.id ?? '')
        await writeStripeSettings(settingsOwner, { stripe_product_id: productId })
        settings = await readConnectedStripeSettings()
      }

      const siteOrigin = /^https?:\/\//.test(String(body.site_url ?? ''))
        ? String(body.site_url).replace(/\/$/, '')
        : '';
      if (!siteOrigin) {
        console.error('[stripe-charge] no usable browser origin')
        return json({ error: 'This browser did not report its address, so Stripe cannot hand back a page.' }, 400)
      }

      const session = await stripeApi('POST', 'checkout/sessions', accessToken, {
        mode: 'payment',
        success_url: `${siteOrigin}/?charge=done`,
        cancel_url: `${siteOrigin}/?charge=skipped`,
        'line_items[0][price_data][currency]': 'usd',
        'line_items[0][price_data][product]': productId,
        'line_items[0][price_data][unit_amount]': String(cents),
        'line_items[0][quantity]': '1',
      })
      if (session.__error) {
        console.error('[stripe-charge] Stripe refused the session', { error: session.__error })
        return json({ error: session.__error }, 500)
      }
      await writeStripeRequest(requestId, {
        stripe_session_id: String(session.id ?? ''),
        charge_state: 'checkout_ready',
      })
      console.log('[stripe-charge] checkout session ready', { session: session.id })
      return json({
        url: session.url ?? '',
        amount_cents: cents,
        fee_percent: settings?.fee_percent ?? 0,
        publishable_key: settings?.publishable_key ?? '',
      })
    }

    if (action === 'finalize') {
      const row = await readStripeRequest(requestId)
      const sessionId = String(body.session_id || row?.stripe_session_id || '')
      if (!sessionId) return json({ error: 'No card charge has been opened for that request.' }, 400)
      const stored = await readConnectedStripeSecret()
      if (!stored?.access_token) return json({ error: 'No Stripe account is connected yet.' }, 400)
      const accessToken = String(stored.access_token)
      const session = await stripeApi('GET', `checkout_sessions/${sessionId}`, accessToken)
      if (session.__error) return json({ error: session.__error }, 500)
      const intentId = String(session?.payment_intent ?? '')
      const status = intentId
        ? String((await stripeApi('GET', `payment_intents/${intentId}`, accessToken))?.status ?? '')
        : ''
      const chargeState = status === 'succeeded' ? 'charged' : status === 'canceled' ? 'cancelled' : 'checkout_ready';
      await writeStripeRequest(requestId, {
        charge_state: chargeState,
        stripe_intent_id: intentId || String(row?.stripe_intent_id ?? ''),
      })
      console.log('[stripe-charge] charge checked', { status })
      return json({ charge_state: chargeState, status })
    }

    const settings = await readConnectedStripeSettings()
    const stored = await readConnectedStripeSecret()
    console.log('[stripe-charge] status requested')
    return json({
      connected: Boolean(stored?.access_token),
      fee_percent: settings?.fee_percent ?? 0,
      publishable_key: settings?.publishable_key ?? '',
    })
  } catch (error) {
    console.error('[stripe-charge] unexpected failure', { error: String(error) })
    return json({ error: 'Stripe could not prepare that charge.' }, 500)
  }
})

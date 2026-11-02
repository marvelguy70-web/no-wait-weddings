# No wait weddings

AI-accelerated wedding cinema. Same-day clips and videos for Instagram, TikTok and YouTube, a live-streamed top tier
with three videographers and one photographer, an AI sitcom/TV-series version of your wedding, CGI passes on request,
six usable revisions with same-day turnaround, and every final delivery shipped on a flash drive and a DVD.

Public site tabs: **Book / schedule**, **Pay for your day**, **Late last-minute hire**, **Price accommodations**,
**Inquiry email**.

Accepted payments: Stripe only, through a Stripe Connect login. The checkout tab logs the amount you are sending; the
studio desk confirms or denies that amount, and only a confirmed amount can open Stripe's own hosted card page. No
wallet links, no pasted payment links, and the browser never holds anything but a public key.

Art direction: every plate on the site is a hand-built vector illustration in `public/assets` (`hero-couple.svg`,
`tier-base.svg`, `tier-top.svg`, `ai-sitcom.svg`, `delivery-drive-dvd.svg`, `logo.svg`, `film-grain.svg` grain tile) —
no stock photography, so the whole site ships as text and SVG.

## Persistence and accounts (Supabase)

All booking, payment-pledge, late-hire, price-accommodation and inquiry records are stored in the Supabase project, so
they survive a refresh and are readable only by signed-in staff accounts.

Tables (created as migrations in the dashboard):

- `nww_settings` — inquiry email target, admin account email, payment links per provider, default provider, accepted
  providers, payment timing note. Public read, staff update.
- `nww_tiers` — the package ledger (base $12,000, planner add-on $3,000, top tier $30,000). Public read, staff update.
- `nww_requests` — every submission from the site tabs. Visitors may insert; only signed-in staff may read, update or
  delete.

## Run it on your device

The dev server already binds to every interface, so the site runs entirely from your machine:

```
npm run dev
```

Open `http://localhost:8080` on your device, or `http://<your-device-ip>:8080` from any other device on the same
network. The admin panel is `http://localhost:8080/admin`.

To get a normal shareable website link on your device without hosting the app anywhere else, point a domain at your
own machine and tunnel it, for example:

```
cloudflare tunnel http://localhost:8080     # free, gives you a https link
ngrok http 8080                             # or ngrok, same idea
```

Map your domain (e.g. `nowaitweddings.com`) to that tunnel in the DNS provider's CNAME/forwarding settings, then set the
Supabase auth callback URLs to that final origin so `/auth/callback` returns correctly.

## Admin panel — what you can change

Sign in at `/admin` with the account the owner lists as the admin email (the first account to sign in claims that slot,
after which only that email may manage the panel). From there you can change:

- the inquiry email that inquiries, bookings, late hires and accommodations land in
- the Stripe connection (log in with Stripe, disconnect it, and the fee note Stripe keeps)
- the charge desk: confirm or deny every logged amount before a card page can exist
- the payment timing copy (default: payment collected 1–2 weeks ahead of the wedding day)
- every package price, pitch line, inclusion list and lead-time note
- the request desk: review every logged request and move it through `new → reviewing → quoted → confirmed / declined`

## Stripe Connect and the charge gate

The wallet links are gone. Card charges run through Stripe Connect, and every amount has to be confirmed on the desk
before any card page exists.

Flow:

1. The couple logs an amount on the **Pay for your day** tab (`nww_requests`, with `charge_decision = pending`,
   `charge_state = awaiting_review`). Anyone may log a pledge without signing in.
2. The owner signs in at `/admin`, opens **Charge review**, and confirms or denies that amount. Confirming sets
   `charge_decision = confirmed` / `charge_state = approved`; denying sets `declined` and no card page can ever be
   opened for that row.
3. A signed-in couple whose email matches the request may now click **Open the card page**. The `stripe-charge` edge
   function creates a Stripe Checkout Session server-side with the connected account's access token and hands back
   Stripe's own hosted URL; the browser only opens it. Confirming/denying again re-reads Stripe's intent status into
   `charge_state` (`charged` / `cancelled`).

Tables:

- `nww_stripe_public` — one row per signed-in user who connected: `connected`, `account_label`, `publishable_key`,
  `fee_percent`, `stripe_product_id`, `payment_note`. Staff may read/update only their own row.
- `nww_stripe_secret` — the access/refresh tokens for whoever connected. Granted to `service_role` only: no browser
  request, public or authenticated, can read it.

Edge functions (`supabase/functions/stripe-connect`, `supabase/functions/stripe-charge`, sharing
`supabase/functions/_shared/nwwStripe.ts`) are the only place the token is used, and they refuse anonymous callers.

To switch it on, set three secrets in **Project → Edge Functions → Manage Secrets**:

- `STRIPE_CLIENT_ID` — the Connect application's client id (`ca_...`) from the Stripe dashboard
- `STRIPE_CLIENT_SECRET` — that application's secret
- `NWW_STRIPE_REDIRECT_URI` — your origin plus `/connect-stripe`, e.g. `https://nowaitweddings.com/connect-stripe`

Register that same address in the Stripe Connect application's **redirect URIs** list. Connecting happens on the admin
panel: **Log in with Stripe** opens Stripe's sign-in page, Stripe bounces back to `/connect-stripe`, and that page
trades the returned `code` for the account token itself (the `state` must match the signed-in user).

Password recovery: the panel's "Send me a reset link" field emails a recovery link whose `RedirectTo` is
`/reset-password` on your origin, so opening it reopens the password-update screen in the same browser, and the panel
reopens on the same account once the new password is saved. The sign-up confirmation link uses the same pattern with
`/auth/callback`. Add both paths to Supabase's Redirect URL allowlist for your origin.

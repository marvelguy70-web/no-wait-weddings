# No wait weddings

AI-accelerated wedding cinema. Same-day clips and videos for Instagram, TikTok and YouTube, a live-streamed top tier
with three videographers and one photographer, an AI sitcom/TV-series version of your wedding, CGI passes on request,
six usable revisions with same-day turnaround, and every final delivery shipped on a flash drive and a DVD.

Public site tabs: **Book / schedule**, **Pay for your day**, **Late last-minute hire**, **Price accommodations**,
**Inquiry email**.

Accepted payments: Cash App, PayPal and Venmo only. Stripe is supported as an optional payment link (paste a link from
the Stripe dashboard in the admin panel — no integration, no card charges, no paid account required).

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
- the Cash App, PayPal, Venmo and optional Stripe links the checkout tab opens
- which providers are accepted and which one is shown first
- the payment timing copy (default: payment collected 1–2 weeks ahead of the wedding day)
- every package price, pitch line, inclusion list and lead-time note
- the request desk: review every logged request and move it through `new → reviewing → quoted → confirmed / declined`

Password recovery: the panel's "Send me a reset link" field emails a recovery link whose `RedirectTo` is
`/reset-password` on your origin, so opening it reopens the password-update screen in the same browser, and the panel
reopens on the same account once the new password is saved. The sign-up confirmation link uses the same pattern with
`/auth/callback`. Add both paths to Supabase's Redirect URL allowlist for your origin.

CREATE TABLE public.nww_settings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contact_email TEXT DEFAULT 'bookings@nowaitweddings.com',
  admin_email TEXT DEFAULT '',
  cashapp_url TEXT DEFAULT 'https://cash.me/nowaitweddings',
  paypal_url TEXT DEFAULT 'https://paypal.me/nowaitweddings',
  venmo_url TEXT DEFAULT 'https://www.venmo.com/u/nowaitweddings',
  stripe_url TEXT DEFAULT '',
  primary_provider TEXT DEFAULT 'cashapp',
  enabled_providers TEXT DEFAULT 'cashapp,paypal,venmo',
  payment_window_note TEXT DEFAULT 'We collect payment 1-2 weeks ahead of the wedding day unless we agree on different pay times.',
  updated_at timestamptz DEFAULT now()
);
INSERT INTO public.nww_settings (id) VALUES ('11111111-1111-1111-1111-111111111111');
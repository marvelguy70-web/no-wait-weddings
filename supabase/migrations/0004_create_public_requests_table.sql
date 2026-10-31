CREATE TABLE public.nww_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  kind TEXT NOT NULL DEFAULT 'booking',
  couple_name TEXT DEFAULT '',
  contact_email TEXT DEFAULT '',
  contact_phone TEXT DEFAULT '',
  wedding_date date,
  venue TEXT DEFAULT '',
  city_state TEXT DEFAULT '',
  guest_count integer,
  tier_key TEXT DEFAULT 'base',
  requested_amount numeric,
  payment_method TEXT DEFAULT 'cashapp',
  details TEXT DEFAULT '',
  status TEXT DEFAULT 'new',
  created_at timestamptz DEFAULT now(),
  created_by uuid
);
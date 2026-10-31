CREATE TABLE public.nww_tiers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tier_key TEXT NOT NULL,
  label TEXT NOT NULL,
  price numeric NOT NULL DEFAULT 0,
  is_addon boolean DEFAULT false,
  tagline TEXT DEFAULT '',
  includes text DEFAULT '',
  lead_time TEXT DEFAULT '',
  sort_order integer DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);
INSERT INTO public.nww_tiers (tier_key, label, price, is_addon, sort_order, tagline, includes, lead_time) VALUES
  ('base', 'Base — Same-Day Cinema Cut', 12000, false, 1, 'One videographer, one photographer, same-day cinema-quality clips.', '1x videographer (cinema camera, gimbal, audio rig)\n1x photographer (ceremony + candids)\nSame-day edit turnaround for Instagram, TikTok and YouTube\nCinema-grade color on every clip\nFinal media shipped on a flash drive and a DVD', 'Same-day turnaround on all clips; payment collected 1-2 weeks ahead of the day.'),
  ('planner', 'Wedding Planner Add-On', 3000, true, 2, 'Adds a full-service wedding planner to any package.', 'Ceremony scripting and timeline management\nVendor coordination and day-of concierge\nRuns seamlessly alongside the base or top package', 'Add-on price is added to the selected package.'),
  ('top', 'Top Tier — Live Stream + AI Series', 30000, false, 3, 'Fully live-streamed wedding, three videographers, one photographer, and your wedding reimagined as an AI series.', '3x videographers (multi-cam cinema coverage)\n1x photographer (full-day documentary)\nFully live-streamed ceremony and reception\nSame-day video turnaround for every platform\nWedding planner included when booked 6+ weeks in advance, or by an agreed last-minute hire\nUp to 6 usable edit revisions per request, same-day turnaround\nChoose any AI sitcom or TV-show theme for your wedding film\nOn-request AI CGI clips with fast turnaround and cinema-grade edits\nFinal media shipped on a flash drive and a DVD', 'Book 6+ weeks out for the planner; last-minute hires are arranged by agreement.');
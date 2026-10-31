GRANT SELECT ON TABLE public.nww_settings TO anon;
GRANT SELECT, UPDATE ON TABLE public.nww_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.nww_settings TO service_role;
ALTER TABLE public.nww_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY nww_settings_public_read ON public.nww_settings FOR SELECT USING (true);
CREATE POLICY nww_settings_staff_update ON public.nww_settings FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY nww_tiers_public_read ON public.nww_tiers FOR SELECT USING (true);
CREATE POLICY nww_tiers_staff_update ON public.nww_tiers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
ALTER TABLE public.nww_tiers ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON TABLE public.nww_tiers TO anon;
GRANT SELECT, UPDATE ON TABLE public.nww_tiers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.nww_tiers TO service_role;
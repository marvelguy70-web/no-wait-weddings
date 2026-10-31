GRANT INSERT ON TABLE public.nww_requests TO anon;
GRANT SELECT, UPDATE, DELETE ON TABLE public.nww_requests TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.nww_requests TO service_role;
ALTER TABLE public.nww_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY nww_requests_public_submit ON public.nww_requests FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY nww_requests_authenticated_submit ON public.nww_requests FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY nww_requests_staff_read ON public.nww_requests FOR SELECT TO authenticated USING (true);
CREATE POLICY nww_requests_staff_update ON public.nww_requests FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY nww_requests_staff_delete ON public.nww_requests FOR DELETE TO authenticated USING (true);
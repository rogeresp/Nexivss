
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.touch_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.sync_property_published() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_partnership_member(UUID, UUID) FROM PUBLIC, anon, authenticated;

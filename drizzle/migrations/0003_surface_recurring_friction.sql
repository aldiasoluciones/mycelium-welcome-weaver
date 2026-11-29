CREATE FUNCTION public.surface_recurring_friction() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NEW.status = 'open' AND NEW.count >= 2 THEN
  INSERT INTO public.friction_pulses(title,situation,area,origin,gap_id)
  VALUES('Duda recurrente · ' || NEW.count || ' consultas',NEW.question,'General','radar',NEW.id)
  ON CONFLICT(gap_id) DO NOTHING;
 END IF;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.surface_recurring_friction() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.surface_recurring_friction() TO service_role;
CREATE TRIGGER surface_recurring_friction AFTER INSERT OR UPDATE OF count ON public.gaps FOR EACH ROW EXECUTE FUNCTION public.surface_recurring_friction();
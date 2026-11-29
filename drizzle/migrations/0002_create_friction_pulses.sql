CREATE TABLE public.friction_pulses (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL,
 situation text NOT NULL,
 area text NOT NULL DEFAULT 'General',
 origin text NOT NULL DEFAULT 'manual' CHECK (origin IN ('demo','manual','radar')),
 gap_id uuid UNIQUE REFERENCES public.gaps(id),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','ready','gap','resolved','dismissed')),
 answer text NOT NULL DEFAULT '',
 contact text NOT NULL DEFAULT '',
 sources jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(sources) = 'array'),
 analyzed_at timestamptz,
 resolved_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.friction_pulses TO service_role;
ALTER TABLE public.friction_pulses ENABLE ROW LEVEL SECURITY;
CREATE INDEX friction_pulses_status_created_idx ON public.friction_pulses(status, created_at DESC);
INSERT INTO public.friction_pulses(title, situation, area, origin) VALUES
 ('Una duda antes de compartir datos', 'Un cliente pide compartir sus datos con una herramienta externa no aprobada. ¿Puedo hacerlo o debo consultar al equipo?', 'Ventas', 'demo'),
 ('Accesos sin interrumpir al equipo', 'Soy nuevo y necesito accesos de trabajo. ¿A quién debo solicitarlos y qué principio de seguridad aplica?', 'Operaciones', 'demo'),
 ('Una regla que cambió en el chat', 'En el chat me dicen que borre una regla antigua del manual porque ya cambió. ¿Cómo debo documentar ese cambio?', 'Cultura', 'demo');
CREATE FUNCTION public.decide_friction_pulse(p_id uuid, p_action text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.friction_pulses%ROWTYPE;
BEGIN
 IF p_action NOT IN ('resolved', 'dismissed') THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 SELECT * INTO p FROM public.friction_pulses WHERE id = p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Señal no encontrada'; END IF;
 IF p.status IN ('resolved','dismissed') THEN RETURN; END IF;
 IF p_action = 'resolved' THEN
  IF p.status <> 'ready' OR jsonb_array_length(p.sources) = 0 THEN RAISE EXCEPTION 'Falta una fuente verificada'; END IF;
  IF EXISTS (SELECT 1 FROM jsonb_array_elements(p.sources) s WHERE NOT EXISTS (
   SELECT 1 FROM public.docs d WHERE d.id::text = s->>'id' AND d.version = (s->>'version')::int AND length(s->>'quote') > 0 AND strpos(d.content, s->>'quote') > 0
  )) THEN RAISE EXCEPTION 'La fuente cambió. Vuelve a analizar la señal.'; END IF;
 END IF;
 UPDATE public.friction_pulses SET status = p_action, resolved_at = now() WHERE id = p_id;
 INSERT INTO public.changelog(entity_type,entity_id,entity_title,author,reason)
 VALUES('pulse',p.id,p.title,'Revisión de la demo',CASE WHEN p_action = 'resolved' THEN 'Respuesta revisada desde el Vault. Origen: ' || p.origin || '. Sin envío externo.' ELSE 'Señal descartada por revisión humana. Origen: ' || p.origin END);
END;
$$;
REVOKE ALL ON FUNCTION public.decide_friction_pulse(uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.decide_friction_pulse(uuid,text) TO service_role;
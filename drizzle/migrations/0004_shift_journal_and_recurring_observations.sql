CREATE TABLE public.shift_journals (
 id uuid PRIMARY KEY,
 doc_id uuid NOT NULL UNIQUE REFERENCES public.docs(id),
 occurred_at timestamptz NOT NULL,
 shift text NOT NULL CHECK (shift IN ('Mañana','Tarde','Noche','Guardia')),
 author text NOT NULL,
 profile_id uuid REFERENCES public.collaborator_profiles(id),
 asset text NOT NULL,
 asset_key text NOT NULL,
 observation text NOT NULL CHECK (observation IN ('Sin anomalías','Vibración','Fuga','Parada','Temperatura','Otro')),
 activities text NOT NULL DEFAULT '',
 news text NOT NULL,
 handover text NOT NULL DEFAULT '',
 lesson text NOT NULL DEFAULT '',
 shared_consent boolean NOT NULL CHECK (shared_consent),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.shift_journals TO service_role;
ALTER TABLE public.shift_journals ENABLE ROW LEVEL SECURITY;
CREATE INDEX shift_journals_occurred_idx ON public.shift_journals(occurred_at DESC);
CREATE INDEX shift_journals_profile_idx ON public.shift_journals(profile_id);
CREATE INDEX shift_journals_pattern_idx ON public.shift_journals(asset_key, observation, occurred_at DESC);
ALTER TABLE public.friction_pulses ADD COLUMN journal_pattern_key text;
CREATE UNIQUE INDEX friction_pulses_journal_pattern_idx ON public.friction_pulses(journal_pattern_key) WHERE journal_pattern_key IS NOT NULL;
CREATE FUNCTION public.save_shift_journal(p_entry jsonb, p_content text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
 v_id uuid := (p_entry->>'id')::uuid;
 v_date timestamptz := (p_entry->>'occurred_at')::timestamptz;
 v_doc uuid;
 v_title text;
 v_asset_key text := lower(regexp_replace(trim(p_entry->>'asset'), '\s+', ' ', 'g'));
 v_pattern text;
 v_count integer := 0;
 v_pulse uuid;
 v_evidence text;
BEGIN
 IF coalesce((p_entry->>'shared_consent')::boolean, false) IS NOT TRUE OR length(trim(p_entry->>'author')) NOT BETWEEN 1 AND 100 OR length(trim(p_entry->>'asset')) NOT BETWEEN 1 AND 120 OR length(trim(p_entry->>'news')) NOT BETWEEN 1 AND 2000 THEN
 RAISE EXCEPTION 'Invalid journal entry';
 END IF;
 -- Serialize retries and pattern creation while keeping the complete save atomic.
 PERFORM pg_advisory_xact_lock(hashtextextended('journal-save', 0));
 SELECT doc_id INTO v_doc FROM public.shift_journals WHERE id = v_id;
 IF FOUND THEN RETURN jsonb_build_object('id',v_id,'doc_id',v_doc,'repeated',0,'pulse_id',null); END IF;
 v_title := left('Diario · ' || left(p_entry->>'occurred_at',10) || ' · ' || (p_entry->>'shift') || ' · ' || trim(p_entry->>'asset'),200);
 INSERT INTO public.docs(title,category,content,author) VALUES(v_title,'Diario de turno',p_content,trim(p_entry->>'author')) RETURNING id INTO v_doc;
 INSERT INTO public.shift_journals(id,doc_id,occurred_at,shift,author,profile_id,asset,asset_key,observation,activities,news,handover,lesson,shared_consent)
 VALUES(v_id,v_doc,v_date,p_entry->>'shift',trim(p_entry->>'author'),(p_entry->>'profile_id')::uuid,trim(p_entry->>'asset'),v_asset_key,p_entry->>'observation',coalesce(p_entry->>'activities',''),trim(p_entry->>'news'),coalesce(p_entry->>'handover',''),coalesce(p_entry->>'lesson',''),true);
 INSERT INTO public.changelog(entity_type,entity_id,entity_title,author,reason,version) VALUES('doc',v_doc,v_title,trim(p_entry->>'author'),'Registro declarado de turno y relevo; no validado por planta',1);
 IF (p_entry->>'observation') IN ('Vibración','Fuga','Parada','Temperatura') AND v_date BETWEEN now()-interval '30 days' AND now() THEN
   SELECT count(DISTINCT ((occurred_at AT TIME ZONE 'UTC')::date, shift)), string_agg('Fuente: '||d.title||' · v'||d.version||' · '||j.author||E'\nObservación declarada: '||j.news, E'\n\n' ORDER BY occurred_at DESC)
   INTO v_count,v_evidence
   FROM public.shift_journals j JOIN public.docs d ON d.id=j.doc_id
   WHERE asset_key=v_asset_key AND observation=p_entry->>'observation' AND occurred_at BETWEEN now()-interval '30 days' AND now();
   IF v_count >= 2 THEN
     v_pattern := v_asset_key || ':' || (p_entry->>'observation');
     INSERT INTO public.friction_pulses(title,situation,area,origin,journal_pattern_key)
     VALUES(left('Observación repetida · '||(p_entry->>'asset')||' · '||(p_entry->>'observation'),90),left('Registros declarados en demo, no verificados: '||v_count||' turnos distintos dentro de 30 días. Revisar las observaciones; no inferir causa, reparación ni permiso de intervención.'||E'\n\n'||v_evidence,1000),'Mantenimiento industrial','radar',v_pattern)
     ON CONFLICT (journal_pattern_key) WHERE journal_pattern_key IS NOT NULL DO NOTHING RETURNING id INTO v_pulse;
   END IF;
 END IF;
 RETURN jsonb_build_object('id',v_id,'doc_id',v_doc,'repeated',v_count,'pulse_id',v_pulse);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.save_shift_journal(jsonb,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_shift_journal(jsonb,text) TO service_role;
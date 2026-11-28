CREATE TABLE public.collaborator_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  title text NOT NULL DEFAULT '',
  area text NOT NULL DEFAULT '',
  avatar text NOT NULL DEFAULT '🍄',
  vibe text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  superpowers text[] NOT NULL DEFAULT '{}',
  ritual text NOT NULL DEFAULT '',
  collaborate text NOT NULL DEFAULT '',
  tools text[] NOT NULL DEFAULT '{}',
  contact text NOT NULL DEFAULT '',
  tutor text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.collaborator_profiles TO service_role;
ALTER TABLE public.collaborator_profiles ENABLE ROW LEVEL SECURITY;
INSERT INTO public.onboarding_tasks (phase, title, description, sort, done)
VALUES ('Día 1', 'Activa tu perfil de colaborador', 'Entrevista viva con Myko: quién eres, tus superpoderes y cómo colaboras.', -1, false);
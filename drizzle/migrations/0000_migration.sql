
create table public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null, title text not null, area text not null default 'Equipo',
  agent text, summary text not null default '',
  responsibilities text[] not null default '{}', deliverables text[] not null default '{}',
  tools text[] not null default '{}', collaborate text not null default '',
  contact text not null default '', updated_at timestamptz not null default now()
);
create table public.docs (
  id uuid primary key default gen_random_uuid(),
  title text not null, category text not null default 'Manual',
  content text not null default '', version int not null default 1,
  author text not null default 'Mycelium', updated_at timestamptz not null default now()
);
create table public.changelog (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null, entity_id uuid, entity_title text not null,
  author text not null, reason text not null default '', version int,
  created_at timestamptz not null default now()
);
create table public.gaps (
  id uuid primary key default gen_random_uuid(),
  question text not null, suggested_contact text not null default '',
  count int not null default 1, status text not null default 'open',
  last_asked timestamptz not null default now()
);
create table public.onboarding_tasks (
  id uuid primary key default gen_random_uuid(),
  phase text not null, title text not null, description text not null default '',
  sort int not null default 0, done boolean not null default false
);
create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  title text not null, period text not null, status text not null default 'planned',
  description text not null default '', sort int not null default 0
);
grant all on public.roles, public.docs, public.changelog, public.gaps, public.onboarding_tasks, public.milestones to service_role;
alter table public.roles enable row level security;
alter table public.docs enable row level security;
alter table public.changelog enable row level security;
alter table public.gaps enable row level security;
alter table public.onboarding_tasks enable row level security;
alter table public.milestones enable row level security;
create index changelog_created_idx on public.changelog (created_at desc);

insert into public.roles (name,title,area,agent,summary,responsibilities,deliverables,tools,collaborate,contact) values
('Adelaida Diaz-Roa','Co-Founder & CEO','Dirección','Myko','Guardiana de la visión, la arquitectura del segundo cerebro y la cultura Mycelium. Creadora de ai-brain-starter.',
 array['Visión y estrategia de producto a largo plazo','Arquitectura del sistema de agentes y del Vault','Cultura y principios de trabajo','Decisiones de contratación clave'],
 array['Roadmap estratégico trimestral','Arquitectura de ai-brain-starter','Principios culturales del Vault'],
 array['Claude Code','MCPs de Google Workspace','Vault (Obsidian/Markdown)'],
 'Llega con contexto escrito en el Vault y una propuesta concreta. Prefiere decisiones documentadas a reuniones largas.','Slack #direccion · adelaida@mycelium.ai'),
('Nelly Ortiz','Co-Founder & Brand/Product','Marca y Producto','Maitake','Diseña la estrategia empresarial, el sistema de personajes miceliales (Myko, Maitake, Celia, Truffle, Spore) y las alianzas.',
 array['Estrategia de negocio y posicionamiento','Sistema de personajes miceliales','Alianzas y partners','Dirección de producto y experiencia'],
 array['Brand book Mycelium','Fichas de personajes','Acuerdos de alianza'],
 array['Figma','Notion','MCP de Instagram'],
 'Comparte borradores pronto; le encanta iterar en voz alta. Toda decisión de marca pasa por ella.','Slack #marca · nelly@mycelium.ai'),
('Equipo de Ingeniería','Ingeniería de Agentes','Ingeniería','Celia','Construye y mantiene los agentes, los MCPs y la infraestructura del segundo cerebro.',
 array['Desarrollo de agentes y conectores MCP','Calidad, pruebas y despliegues','Resolución de bloqueos técnicos'],
 array['Releases semanales','Runbooks técnicos','Notas de bloqueos resueltos en el Vault'],
 array['Claude Code','GitHub','MCPs de Google Workspace y WhatsApp'],
 'Abre un issue con contexto, pasos y lo que ya probaste. Un bloqueo de más de 2 horas se escala en #ingenieria.','Slack #ingenieria'),
('Equipo de Producto','Producto y Experiencia','Producto','Maitake','Traduce necesidades de clientes en funcionalidades y mantiene el roadmap táctico.',
 array['Descubrimiento con clientes','Priorización del backlog','Especificaciones y criterios de aceptación'],
 array['PRDs','Backlog priorizado','Notas de release'],
 array['Notion','Figma','Google Workspace'],
 'Trae evidencia (citas de clientes, métricas). Las ideas entran por el formulario de producto.','Slack #producto'),
('Truffle','Ventas Enterprise','Ventas','Truffle','Encuentra y cultiva cuentas valiosas: el hongo que huele el tesoro bajo tierra.',
 array['Prospección y discovery enterprise','Demos y propuestas','Negociación y cierre'],
 array['Pipeline actualizado','Propuestas comerciales','Notas de llamadas en el Vault'],
 array['CRM','MCP de WhatsApp','Google Workspace'],
 'Avísale antes de contactar a cualquier cliente enterprise. Comparte aprendizajes de llamadas el mismo día.','Slack #ventas'),
('Spore','Marketing y Comunidad','Marketing','Spore','Esparce historias de Mycelium para que germinen nuevas conexiones.',
 array['Contenido y redes sociales','Campañas y lanzamientos','Comunidad'],
 array['Calendario editorial','Piezas para Instagram','Reportes de campaña'],
 array['MCP de Instagram','Canva','Google Workspace'],
 'Pide contenido con 5 días de anticipación usando el brief de Spore.','Slack #marketing'),
('Operaciones y Soporte','Operaciones & Customer Care','Operaciones','Celia','Mantiene la red sana: procesos internos, soporte a clientes y seguridad operativa.',
 array['Soporte de primer y segundo nivel','Procesos internos y accesos','Cumplimiento de seguridad y datos'],
 array['SOPs operativos','Métricas de soporte','Altas y bajas de accesos'],
 array['Google Workspace','MCP de WhatsApp','Helpdesk'],
 'Para accesos nuevos usa el formulario de Ops; incidentes de seguridad se reportan de inmediato en #seguridad.','Slack #ops');

insert into public.docs (title,category,content,version,author) values
('Cultura Mycelium y principios de trabajo','Cultura',E'# Cultura Mycelium\n\nSomos la red subterránea que conecta el bosque: invisible, paciente y esencial.\n\n## This is what Tuesday feels like\nNo esperamos a los lanzamientos para sentir orgullo. Un martes cualquiera debe sentirse como el mejor día de trabajo: foco profundo, colaboración ligera y algo aprendido que queda escrito.\n\n## Vault as ground truth\nSi no está en el Vault, no existe. Las decisiones, reglas y aprendizajes se documentan en el Vault y esa es la única fuente de verdad. Los agentes responden solo desde ahí.\n\n## Linaje de reglas bi-temporal\nCada regla guarda dos tiempos: cuándo fue verdad en el negocio (tiempo válido) y cuándo la registramos (tiempo de registro). Nunca borramos: versionamos, con autor y motivo.\n\n## Nuestros agentes\n- **Myko**: el guía de onboarding y segundo cerebro.\n- **Maitake**: producto y marca.\n- **Celia**: ingeniería y operaciones.\n- **Truffle**: ventas.\n- **Spore**: marketing.',3,'Adelaida Diaz-Roa'),
('Manual de herramientas','Herramientas',E'# Manual de herramientas\n\n## Claude Code\nEntorno principal para construir agentes. Trabaja siempre en una rama, describe el objetivo en el primer mensaje y guarda los aprendizajes en el Vault.\n\n## MCPs de Google Workspace\nConectan Gmail, Calendar, Drive y Docs con los agentes. Acceso solicitado vía Operaciones. Nunca compartas documentos de clientes fuera del dominio.\n\n## MCP de WhatsApp\nUsado por Ventas y Soporte para conversaciones con clientes. Los mensajes a clientes enterprise requieren aviso previo a Truffle.\n\n## MCP de Instagram\nGestionado por Spore. Publicaciones siguen el calendario editorial y el brand book de Nelly.',2,'Equipo de Ingeniería'),
('Guía de seguridad y ética de datos','Seguridad',E'# Seguridad y ética de datos\n\n1. **Mínimo privilegio**: pide solo los accesos que necesitas.\n2. **Datos de clientes**: nunca se pegan en herramientas externas no aprobadas.\n3. **Secretos**: las claves viven en el gestor de secretos, jamás en el código o en el chat.\n4. **Incidentes**: repórtalos en #seguridad en menos de 1 hora.\n5. **Ética**: los agentes no inventan. Si no hay fuente, lo dicen y derivan a una persona.',1,'Operaciones y Soporte'),
('Cómo documentar una regla en el Vault','SOP',E'# SOP: documentar una regla\n\n1. Título claro en forma de regla.\n2. Contexto: por qué existe.\n3. Tiempo válido (desde cuándo aplica) y fecha de registro.\n4. Autor y referente.\n5. Si reemplaza otra regla, enlázala: nunca la borres.',1,'Adelaida Diaz-Roa');

insert into public.onboarding_tasks (phase,title,description,sort) values
('Día 1','Conoce a Myko','Haz tu primera pregunta al asistente por voz o chat.',1),
('Día 1','Lee la Cultura Mycelium','Lee el manual de cultura en el Vault.',2),
('Día 1','Recibe tus accesos','Solicita Google Workspace y Slack a Operaciones.',3),
('Semana 1','Explora el directorio de roles','Identifica a tus 3 referentes principales.',4),
('Semana 1','Completa una práctica de rol','Termina un escenario en el simulador.',5),
('Semana 1','Lee la guía de seguridad','Confirma que entiendes la ética de datos.',6),
('Mes 1','Documenta tu primera regla','Agrega o mejora una nota en el Vault.',7),
('Mes 1','Cierra un vacío de información','Resuelve una pregunta del radar.',8),
('Mes 1','Revisión con tu líder','Conversación de 30 días sobre tu crecimiento.',9);

insert into public.milestones (title,period,status,description,sort) values
('ai-brain-starter v1','Q3 2026','done','Primera versión del segundo cerebro open source.',1),
('Onboarding con Myko','Q4 2026','in_progress','Asistente de voz y chat para nuevos integrantes (Hackathon 30x).',2),
('Red de agentes conectada','Q1 2027','planned','Myko, Maitake, Celia, Truffle y Spore comparten memoria.',3),
('Mycelium Enterprise','Q2 2027','planned','Lanzamiento para clientes enterprise con Vault privado.',4);

insert into public.changelog (entity_type,entity_title,author,reason,version) values
('doc','Cultura Mycelium y principios de trabajo','Adelaida Diaz-Roa','Se agregó el linaje de reglas bi-temporal',3),
('doc','Manual de herramientas','Equipo de Ingeniería','Se documentó el MCP de Instagram',2);

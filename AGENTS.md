<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Mycelium onboarding brain
- All database access goes through server functions in src/lib/brain.functions.ts using the admin client; tables have RLS on with no public policies. Why: no sign-in in the demo, so the browser never touches tables directly.
- One shared query key ["brain"] (src/lib/brain-query.ts) holds every table; every save invalidates it. Why: Myko must know edits on the very next question.
- Myko answers only from Vault rows injected into the prompt, with a strict JSON schema (answer, sources, documented, contact); undocumented questions are logged in gaps. Why: deterministic, cited, no hallucinations.
- Every doc/role save writes a changelog row with author and reason; docs bump version. Why: bi-temporal rule lineage, nothing is deleted.
- Voice: listening uses browser Web Speech Recognition; Myko speaks with AI neural TTS (speakText server fn, Gemini TTS voice Aoede) and falls back to browser speech synthesis on failure. Why: user asked for ultra-realistic human voice.
- Collaborator profiles (src/routes/perfil.tsx) come from a scripted step-by-step interview, not the AI; saving writes a changelog row and completes the "Activa tu perfil de colaborador" task. Why: activation must be first, fast and deterministic.
- The assistant hands profile-creation intent to /perfil with nuevo=true, even when shared demo profiles exist. Why: general AI chat cannot save profiles and must not conduct a dead-end interview.
- Assistant request history uses shared validation limits from src/lib/chat-history.ts, while the UI retains all messages. Why: long conversations must not fail the server validator.
- Assistant answers use Gemini Flash structured JSON with minimal reasoning; sparring keeps its existing model. Why: reduce conversational latency without dropping Vault citations.
- Voice hands-free is explicitly started by the user, pauses recognition during requests/audio, and resumes after playback; permission errors disable it. Why: avoid repeated taps, echoes, and microphone retry loops.
- Assistant messages scroll in a bounded pane, never by scrolling the document; neural speech prefetches the remainder after the first sentence. Why: keep controls visible and reduce the initial audio wait.
- Friction pulses share the brain query and server-function boundary; AI selects server-owned evidence keys, current quotations are revalidated, and human resolution is transactional with a changelog entry. Why: prevent fabricated citations, stale decisions and duplicate resolution counts.
- The radar surfaces at most three signals from demo cases, manual situations or recurring in-app gaps; no external monitoring or saved-time metric is implied. Why: distinguish verified app activity from unconnected services and estimates.
- Sensory preferences live in a root React context, hydrate from validated local storage, and govern global CSS and the shared voice hook; never attach them to shared demo profiles. Why: keep adaptations consistent without disclosing personal preferences or muting another visitor.
- Easy reading is an on-demand, cached transformation with exactly three points and validated literal evidence; document versions are checked before and after generation, and original text and source metadata stay available. Why: simplified reading must not replace the canonical Vault or invent provenance.
- Screen-reader announcements use one root live region, not TTS; transient recognition text and conversation logs do not announce independently. Why: avoid audio duplication and preserve silent sensory modes while assistive technology stays user-controlled.
- Voice captions follow actual neural audio chunk playback and browser synthesis boundary events, never estimated word timings; silent modes show complete static text and caption preferences remain local. Why: preserve truthful synchronization without artificial reading deadlines or duplicate live announcements.
- Specialist agents use validated IDs and shared definitions in src/lib/agents.ts; selection changes identity and lens, never the Vault evidence/citation rules. Global and voice shortcuts ignore open dialogs and repeated keys. Why: keep every agent trustworthy and motor interactions predictable.
- Agent context and suggested questions share src/lib/agents.ts; askMyko applies that context to every agent with a fresh Vault read. Why: keep all specialties aligned without divergent company or safety rules.
- Industrial cases and safety instructions share src/lib/maintenance.ts across chat, radar and simulator; demo documents never authorize intervention or restart. Why: keep industrial examples separate from approved asset procedures.
- Care data uses opt-in validated local storage, never profiles, AI or connectors. Why: wellbeing is private in this shared demo.
- Connector status stays pending until real access is verified. Why: a catalog is not a live integration.
- Journal saves atomically append Vault evidence, audit and deduplicated turn-pattern signals via a service-only RPC. Why: retries must not duplicate unverified observations.
- Brand assets use official CDN asset pointers and a local SVG favicon; global typography and palette remain CSS tokens beneath sensory overrides. Why: keep branding consistent without overriding personal accessibility preferences.
- Primary navigation and keyboard destinations share src/lib/navigation.ts; secondary areas retain their URLs through an overflow menu. Why: simplify the main flow without breaking accessibility or existing links.

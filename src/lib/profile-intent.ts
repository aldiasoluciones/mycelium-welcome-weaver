/** Keep profile creation in the scripted interview, never in the general AI chat. */
export function startsProfileInterview(text: string): boolean {
  const normalized = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return /\b(activar|activa|crear|crea|iniciar|inicia|completar|completa|hacer|haz)\b.{0,30}\bperfil\b|\b(perfilacion|onboarding)\b|\bsoy\s+(nueva|nuevo)\b.{0,40}\b(empresa|equipo|mycelium)\b|\b(mi nombre es|me llamo)\b/.test(normalized);
}
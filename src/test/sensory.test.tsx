import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SensoryProvider, useSensory } from "@/hooks/use-sensory";
import { useVoice } from "@/hooks/use-voice";
import { parseSensoryPreferences, sensoryBehavior, SENSORY_STORAGE_KEY, usesReadableFont } from "@/lib/sensory";

const { tts } = vi.hoisted(() => ({ tts: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => tts }));
vi.mock("@/lib/brain.functions", () => ({ speakText: vi.fn() }));

beforeEach(() => { localStorage.clear(); tts.mockReset(); });
afterEach(() => {
  cleanup(); localStorage.clear(); vi.restoreAllMocks(); vi.unstubAllGlobals();
  delete document.documentElement.dataset["sensory"];
  delete document.documentElement.dataset["textSize"];
  delete document.documentElement.dataset["reducedMotion"];
  delete document.documentElement.dataset["readableFont"];
});

describe("Sintonía Sensorial", () => {
  it("defaults to readable typography in calm and contrast but allows an explicit override", () => {
    expect(usesReadableFont({ mode: "calm", textSize: "normal" })).toBe(true);
    expect(usesReadableFont({ mode: "contrast", textSize: "normal" })).toBe(true);
    expect(usesReadableFont({ mode: "standard", textSize: "normal" })).toBe(false);
    expect(usesReadableFont({ mode: "calm", textSize: "normal", typography: "brand" })).toBe(false);
  });
  it("persists the optional typography choice and rejects unknown choices", () => {
    expect(parseSensoryPreferences('{"mode":"standard","textSize":"normal","typography":"readable"}')?.typography).toBe("readable");
    expect(parseSensoryPreferences('{"mode":"standard","textSize":"normal","typography":"unknown"}')).toBeNull();
  });
  it("keeps standard voice available", () => {
    expect(sensoryBehavior("standard", false).audioAllowed).toBe(true);
  });
  it("disables movement in calm mode", () => {
    expect(sensoryBehavior("calm", false).reducedMotion).toBe(true);
  });
  it("respects operating-system reduced motion in every mode", () => {
    for (const mode of ["standard", "calm", "contrast", "visual"] as const) {
      expect(sensoryBehavior(mode, true).reducedMotion).toBe(true);
    }
  });
  it("enables reinforced contrast only in contrast mode", () => {
    expect(sensoryBehavior("contrast", false).highContrast).toBe(true);
    expect(sensoryBehavior("standard", false).highContrast).toBe(false);
  });
  it("rejects corrupt or unknown stored preferences", () => {
    expect(parseSensoryPreferences("invalid")).toBeNull();
    expect(parseSensoryPreferences('{"mode":"unknown","textSize":"normal"}')).toBeNull();
    expect(parseSensoryPreferences('{"mode":"calm","textSize":"huge"}')).toBeNull();
  });
  it("restores mode and text size on a new session", async () => {
    const first = renderHook(useSensory, { wrapper: SensoryProvider });
    act(() => first.result.current.update({ mode: "contrast", textSize: "larger" }));
    await waitFor(() => expect(parseSensoryPreferences(localStorage.getItem(SENSORY_STORAGE_KEY))).toEqual({ mode: "contrast", textSize: "larger" }));
    first.unmount();
    const next = renderHook(useSensory, { wrapper: SensoryProvider });
    await waitFor(() => expect(next.result.current.preferences).toEqual({ mode: "contrast", textSize: "larger" }));
  });
  it("opens and closes with Alt+A", () => {
    const { result } = renderHook(useSensory, { wrapper: SensoryProvider });
    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyA", altKey: true, cancelable: true })));
    expect(result.current.open).toBe(true);
    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyA", altKey: true, cancelable: true })));
    expect(result.current.open).toBe(false);
  });
  for (const mode of ["calm", "visual"] as const) {
    it(`never requests neural audio in ${mode} mode`, async () => {
      localStorage.setItem(SENSORY_STORAGE_KEY, JSON.stringify({ mode, textSize: "normal" }));
      const { result } = renderHook(() => useVoice(vi.fn()), { wrapper: SensoryProvider });
      await act(async () => { await result.current.speak("Bienvenida a la red."); });
      expect(tts).not.toHaveBeenCalled();
      expect(result.current.speaking).toBe(false);
    });
  }
  it("cancels audio being prepared when switching to visual mode", async () => {
    let resolveAudio: ((value: { ok: true; type: string; audio: string }) => void) | undefined;
    tts.mockImplementation(() => new Promise((resolve) => { resolveAudio = resolve; }));
    const audio = vi.fn();
    vi.stubGlobal("Audio", audio);
    const { result } = renderHook(() => ({ sensory: useSensory(), voice: useVoice(vi.fn()) }), { wrapper: SensoryProvider });
    let pending: Promise<void> = Promise.resolve();
    act(() => { pending = result.current.voice.speak("Bienvenida a la red."); });
    expect(result.current.voice.preparing).toBe(true);
    act(() => result.current.sensory.update({ mode: "visual", textSize: "normal" }));
    await act(async () => { resolveAudio?.({ ok: true, type: "audio/wav", audio: "audio" }); await pending; });
    expect(audio).not.toHaveBeenCalled();
    expect(result.current.voice.speaking).toBe(false);
  });
  it("remains usable when browser storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    const { result } = renderHook(useSensory, { wrapper: SensoryProvider });
    act(() => result.current.update({ mode: "calm", textSize: "large" }));
    expect(result.current.storageAvailable).toBe(false);
    expect(result.current.preferences.mode).toBe("calm");
    expect(result.current.audioAllowed).toBe(false);
  });
});
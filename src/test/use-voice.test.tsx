import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useVoice } from "@/hooks/use-voice";

const { tts } = vi.hoisted(() => ({ tts: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => tts }));
vi.mock("@/lib/brain.functions", () => ({ speakText: vi.fn() }));

class Recognition {
  static latest: Recognition | undefined;
  lang = ""; interimResults = false; continuous = false;
  onresult: ((e: { results: { 0: { transcript: string }; isFinal: boolean }[] }) => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  start = vi.fn();
  stop = vi.fn();
  constructor() { Recognition.latest = this; }
}
class TestAudio {
  static latest: TestAudio | undefined;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  play = vi.fn(() => Promise.resolve());
  pause = vi.fn();
  constructor() { TestAudio.latest = this; }
}
function rec() {
  const current = Recognition.latest;
  if (!current) throw new Error("Missing recognition");
  return current;
}

describe("Myko hands-free turns", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("SpeechRecognition", Recognition);
    vi.stubGlobal("Audio", TestAudio);
    tts.mockResolvedValue({ ok: true, type: "audio/wav", audio: "audio" });
  });
  afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

  it("does not activate the microphone before a user gesture", () => {
    renderHook(() => useVoice(vi.fn()));
    act(() => vi.advanceTimersByTime(5000));
    expect(rec().start).not.toHaveBeenCalled();
  });

  it("shows neural captions only after playback starts, then clears them on completion", async () => {
    const { result } = renderHook(() => useVoice(vi.fn()));
    let playback: Promise<void> = Promise.resolve();
    await act(async () => { playback = result.current.speak("Bienvenido a la red."); await Promise.resolve(); });
    expect(result.current.caption).toBe("Bienvenido a la red.");
    await act(async () => { TestAudio.latest?.onended?.(); await playback; });
    expect(result.current.caption).toBe("");
  });

  it("updates captions at actual chunk changes", async () => {
    const { result } = renderHook(() => useVoice(vi.fn()));
    const first = "El Vault conserva las reglas de Mycelium.";
    const rest = "Cada respuesta cita su fuente.";
    let playback: Promise<void> = Promise.resolve();
    await act(async () => { playback = result.current.speak(`${first} ${rest}`); await Promise.resolve(); });
    expect(result.current.caption).toBe(first);
    await act(async () => { TestAudio.latest?.onended?.(); await Promise.resolve(); });
    expect(result.current.caption).toBe(rest);
    act(() => result.current.stopSpeaking());
    await act(async () => { await playback; });
    expect(result.current.caption).toBe("");
  });

  it("does not display stale captions if interrupted during preparation", async () => {
    let resolveAudio: ((value: { ok: true; type: string; audio: string }) => void) | undefined;
    tts.mockImplementation(() => new Promise((resolve) => { resolveAudio = resolve; }));
    const { result } = renderHook(() => useVoice(vi.fn()));
    let playback: Promise<void> = Promise.resolve();
    act(() => { playback = result.current.speak("Respuesta cancelada."); });
    expect(result.current.caption).toBe("");
    act(() => result.current.stopSpeaking());
    await act(async () => { resolveAudio?.({ ok: true, type: "audio/wav", audio: "audio" }); await playback; });
    expect(result.current.caption).toBe("");
    expect(result.current.speaking).toBe(false);
  });

  it("resumes listening after an answer without another sphere tap", async () => {
    const { result, rerender } = renderHook(({ busy }) => useVoice(vi.fn(), busy), { initialProps: { busy: false } });
    act(() => result.current.startConversation());
    expect(rec().start).toHaveBeenCalledTimes(1);
    rerender({ busy: true });
    act(() => { result.current.stopListening(); rec().onend?.(); });
    act(() => vi.advanceTimersByTime(1000));
    expect(rec().start).toHaveBeenCalledTimes(1);
    let playback: Promise<void> = Promise.resolve();
    await act(async () => { playback = result.current.speak("Bienvenido a la red."); await Promise.resolve(); });
    rerender({ busy: false });
    act(() => vi.advanceTimersByTime(1000));
    expect(rec().start).toHaveBeenCalledTimes(1);
    await act(async () => { TestAudio.latest?.onended?.(); await playback; });
    act(() => vi.advanceTimersByTime(500));
    expect(rec().start).toHaveBeenCalledTimes(2);
    expect(result.current.listening).toBe(true);
  });

  it("pausing prevents automatic reactivation", () => {
    const { result } = renderHook(() => useVoice(vi.fn()));
    act(() => result.current.startConversation());
    act(() => { result.current.pauseConversation(); rec().onend?.(); });
    act(() => vi.advanceTimersByTime(5000));
    expect(rec().start).toHaveBeenCalledTimes(1);
    expect(result.current.handsFree).toBe(false);
  });

  it("permission denial disables hands-free instead of retrying", () => {
    const { result } = renderHook(() => useVoice(vi.fn()));
    act(() => result.current.startConversation());
    act(() => { rec().onerror?.({ error: "not-allowed" }); rec().onend?.(); });
    act(() => vi.advanceTimersByTime(5000));
    expect(rec().start).toHaveBeenCalledTimes(1);
    expect(result.current.handsFree).toBe(false);
  });

  it("sends a final transcript once and ignores duplicate results", () => {
    const onFinal = vi.fn();
    const { result } = renderHook(() => useVoice(onFinal));
    act(() => result.current.startConversation());
    act(() => {
      const event = { results: [{ 0: { transcript: "¿Qué es el Vault?" }, isFinal: true }] };
      rec().onresult?.(event);
      rec().onresult?.(event);
    });
    expect(onFinal).toHaveBeenCalledExactlyOnceWith("¿Qué es el Vault?");
  });

  it("pauses and resumes the current neural audio without restarting it", async () => {
    const { result } = renderHook(() => useVoice(vi.fn()));
    let playback: Promise<void> = Promise.resolve();
    await act(async () => { playback = result.current.speak("Una respuesta para pausar."); await Promise.resolve(); });
    const audio = TestAudio.latest;
    expect(audio?.play).toHaveBeenCalledTimes(1);
    act(() => result.current.togglePause());
    expect(audio?.pause).toHaveBeenCalledTimes(1);
    expect(result.current.paused).toBe(true);
    expect(result.current.caption).toBe("Una respuesta para pausar.");
    await act(async () => { result.current.togglePause(); await Promise.resolve(); });
    expect(audio?.play).toHaveBeenCalledTimes(2);
    expect(result.current.paused).toBe(false);
    act(() => result.current.stopSpeaking());
    await act(async () => { await playback; });
  });
});

import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { speakText } from "@/lib/brain.functions";
import { speechChunks } from "@/lib/speech-chunks";
import { useSensory } from "@/hooks/use-sensory";
import { sentenceAtBoundary } from "@/lib/voice-captions";

type Rec = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null;
  start: () => void; stop: () => void;
};

export function useVoice(onFinal: (text: string) => void, busy = false) {
  const { audioAllowed } = useSensory();
  const audioAllowedRef = useRef(audioAllowed);
  audioAllowedRef.current = audioAllowed;
  const [supported, setSupported] = useState({ listen: false, speak: false });
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [handsFree, setHandsFree] = useState(false);
  const [error, setError] = useState("");
  const [interim, setInterim] = useState("");
  const [caption, setCaption] = useState("");
  const recRef = useRef<Rec | null>(null);
  const accepted = useRef(false);
  const blocked = useRef(false);
  blocked.current = busy || speaking;
  const cb = useRef(onFinal);
  cb.current = onFinal;
  const tts = useServerFn(speakText);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const finishPlayback = useRef<(() => void) | null>(null);
  const turn = useRef(0);

  const cancelAudio = useCallback(() => {
    setCaption("");
    setPaused(false);
    audioRef.current?.pause();
    audioRef.current = null;
    window.speechSynthesis?.cancel();
    finishPlayback.current?.();
    finishPlayback.current = null;
  }, []);

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    setSupported({ listen: !!Ctor, speak: true });
    if (Ctor) {
      const rec = new Ctor();
      rec.lang = "es-ES";
      rec.interimResults = true;
      rec.continuous = false;
      rec.onresult = (e) => {
        if (accepted.current || blocked.current) return;
        let text = "";
        let final = false;
        for (let i = 0; i < e.results.length; i++) {
          const r = e.results[i];
          if (!r) continue;
          text += r[0]?.transcript ?? "";
          if (r.isFinal) final = true;
        }
        setInterim(text);
        if (final && text.trim()) {
          accepted.current = true;
          rec.stop();
          setListening(false);
          cb.current(text.trim());
        }
      };
      rec.onend = () => { setListening(false); setInterim(""); };
      rec.onerror = (e) => {
        setListening(false);
        if (e.error !== "no-speech" && e.error !== "aborted") {
          setHandsFree(false);
          setError(e.error === "not-allowed" || e.error === "service-not-allowed"
            ? "No hay permiso para usar el micrófono. Puedes seguir por chat."
            : "El micrófono se desconectó. Puedes reactivarlo o seguir por chat.");
        }
      };
      recRef.current = rec;
    }
    return () => {
      turn.current++;
      const rec = recRef.current;
      if (rec) { rec.onresult = null; rec.onend = null; rec.onerror = null; rec.stop(); }
      recRef.current = null;
      cancelAudio();
    };
  }, [cancelAudio]);

  const listen = useCallback(() => {
    const rec = recRef.current;
    if (!rec) return;
    turn.current++;
    cancelAudio();
    setSpeaking(false);
    setPreparing(false);
    setError("");
    accepted.current = false;
    try { rec.start(); setListening(true); } catch { /* already started */ }
  }, [cancelAudio]);

  const stopListening = useCallback(() => {
    accepted.current = true;
    recRef.current?.stop();
    setListening(false);
    setInterim("");
  }, []);

  // No microphone until an explicit gesture. Never listen to Myko's own audio.
  useEffect(() => {
    if (!handsFree || busy || speaking || listening) return;
    const timer = window.setTimeout(listen, 400);
    return () => window.clearTimeout(timer);
  }, [handsFree, busy, speaking, listening, listen]);

  const stopSpeaking = useCallback(() => {
    turn.current++;
    cancelAudio();
    setSpeaking(false);
    setPreparing(false);
  }, [cancelAudio]);

  const togglePause = useCallback(() => {
    if (!speaking || preparing) return;
    if (!paused) {
      audioRef.current?.pause();
      window.speechSynthesis?.pause();
      setPaused(true);
      return;
    }
    setError("");
    const audio = audioRef.current;
    if (audio) {
      void audio.play().then(() => setPaused(false)).catch(() => {
        setError("No se pudo reanudar la voz. Puedes seguir leyendo la respuesta.");
        stopSpeaking();
      });
    } else {
      window.speechSynthesis?.resume();
      setPaused(false);
    }
  }, [paused, preparing, speaking, stopSpeaking]);

  const pauseConversation = useCallback(() => {
    setHandsFree(false);
    stopListening();
    stopSpeaking();
  }, [stopListening, stopSpeaking]);

  useEffect(() => {
    if (!audioAllowed) pauseConversation();
  }, [audioAllowed, pauseConversation]);

  const startConversation = useCallback(() => {
    if (!recRef.current) return;
    setHandsFree(true);
    if (!blocked.current) listen();
  }, [listen]);

  const browserSpeak = useCallback((text: string, id: number) => new Promise<void>((resolve) => {
    if (id !== turn.current || !("speechSynthesis" in window)) { resolve(); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "es-ES";
    u.rate = 1;
    u.pitch = 1;
    const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("es"));
    const voice = voices.find((v) => /natural|neural|online|premium|enhanced|google/i.test(v.name)) ?? voices[0];
    if (voice) u.voice = voice;
    finishPlayback.current = resolve;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    u.onstart = () => { if (id === turn.current) setCaption(sentenceAtBoundary(text, 0)); };
    u.onboundary = (event) => { if (id === turn.current) setCaption(sentenceAtBoundary(text, event.charIndex)); };
    setPreparing(false);
    window.speechSynthesis.speak(u);
  }), []);

  const speak = useCallback(async (text: string) => {
    if (!audioAllowedRef.current) return;
    const chunks = speechChunks(text);
    if (!chunks.length) return;
    const id = ++turn.current;
    stopListening();
    cancelAudio();
    setSpeaking(true);
    setPreparing(true);
    // Convert rejection to a value immediately, including prefetched audio.
    const prepare = (chunk: string) => tts({ data: { text: chunk } }).catch(() => null);
    let pending = prepare(chunks[0] ?? text);
    for (let i = 0; i < chunks.length; i++) {
      const r = await pending;
      if (id !== turn.current) return;
      if (!r?.ok) {
        await browserSpeak(chunks.slice(i).join(" "), id);
        break;
      }
      const next = chunks[i + 1];
      if (next) pending = prepare(next);
      try {
        const a = new Audio(`data:${r.type};base64,${r.audio}`);
        audioRef.current = a;
        await new Promise<void>((resolve, reject) => {
          finishPlayback.current = resolve;
          a.onended = () => resolve();
          a.onerror = () => reject(new Error("Audio unavailable"));
          a.play().then(() => {
            if (id !== turn.current) { a.pause(); return; }
            setCaption(chunks[i] ?? "");
            setPreparing(false);
          }).catch(reject);
        });
      } catch {
        if (id !== turn.current) return;
        await browserSpeak(chunks.slice(i).join(" "), id);
        break;
      }
    }
    if (id === turn.current) {
      finishPlayback.current = null;
      audioRef.current = null;
      setSpeaking(false);
      setPreparing(false);
      setCaption("");
    }
  }, [tts, browserSpeak, stopListening, cancelAudio]);

  return { supported, listening, speaking, paused, preparing, handsFree, error, interim, caption, listen, stopListening, speak, stopSpeaking, togglePause, startConversation, pauseConversation };
}

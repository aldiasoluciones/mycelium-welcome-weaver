import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { speakText } from "@/lib/brain.functions";

type Rec = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null; onerror: (() => void) | null;
  start: () => void; stop: () => void;
};

export function useVoice(onFinal: (text: string) => void) {
  const [supported, setSupported] = useState({ listen: false, speak: false });
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [interim, setInterim] = useState("");
  const recRef = useRef<Rec | null>(null);
  const cb = useRef(onFinal);
  cb.current = onFinal;
  const tts = useServerFn(speakText);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const turn = useRef(0);

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    setSupported({ listen: !!Ctor, speak: "speechSynthesis" in window });
    const cleanup = () => {
      turn.current++;
      const rec = recRef.current;
      if (rec) {
        rec.onresult = null;
        rec.onend = null;
        rec.onerror = null;
        rec.stop();
      }
      recRef.current = null;
      window.speechSynthesis?.cancel();
      audioRef.current?.pause();
      audioRef.current = null;
    };
    if (!Ctor) return cleanup;
    const rec = new Ctor();
    rec.lang = "es-ES";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      let text = "";
      let final = false;
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (!r) continue;
        text += r[0]?.transcript ?? "";
        if (r.isFinal) final = true;
      }
      setInterim(text);
      if (final && text.trim()) cb.current(text.trim());
    };
    rec.onend = () => { setListening(false); setInterim(""); };
    rec.onerror = () => { setListening(false); };
    recRef.current = rec;
    return cleanup;
  }, []);

  const listen = useCallback(() => {
    if (!recRef.current) return;
    turn.current++;
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    try { recRef.current.start(); setListening(true); } catch { /* already started */ }
  }, []);
  const stopListening = useCallback(() => recRef.current?.stop(), []);

  const browserSpeak = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) return setSpeaking(false);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "es-ES";
    u.rate = 1.0;
    u.pitch = 1.0;
    const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("es"));
    const voice = voices.find((v) => /natural|neural|online|premium|enhanced|google/i.test(v.name)) ?? voices[0];
    if (voice) u.voice = voice;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
  }, []);

  const speak = useCallback(async (text: string) => {
    const id = ++turn.current;
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
    setSpeaking(true);
    try {
      const r = await tts({ data: { text: text.slice(0, 1500) } });
      if (id !== turn.current) return;
      if (!r.ok) return browserSpeak(text);
      const a = new Audio(`data:${r.type};base64,${r.audio}`);
      audioRef.current = a;
      a.onended = () => setSpeaking(false);
      a.onerror = () => setSpeaking(false);
      await a.play();
    } catch {
      if (id === turn.current) browserSpeak(text);
    }
  }, [tts, browserSpeak]);
  const stopSpeaking = useCallback(() => { turn.current++; audioRef.current?.pause(); window.speechSynthesis?.cancel(); setSpeaking(false); }, []);

  return { supported, listening, speaking, interim, listen, stopListening, speak, stopSpeaking };
}

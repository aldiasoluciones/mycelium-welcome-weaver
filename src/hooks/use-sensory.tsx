import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { DEFAULT_SENSORY, parseSensoryPreferences, sensoryBehavior, SENSORY_STORAGE_KEY, SENSORY_MODES, usesReadableFont, type SensoryPreferences } from "@/lib/sensory";
import { useAnnouncements } from "@/hooks/use-announcements";

const SensoryContext = createContext({
  preferences: DEFAULT_SENSORY,
  ...sensoryBehavior("standard", false),
  ready: false,
  open: false,
  storageAvailable: true,
  setOpen: (_open: boolean) => {},
  restoreFocus: () => {},
  update: (_preferences: SensoryPreferences) => {},
});

export function SensoryProvider({ children }: { children: ReactNode }) {
  const { announce } = useAnnouncements();
  const [preferences, setPreferences] = useState(DEFAULT_SENSORY);
  const [ready, setReady] = useState(false);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [open, setOpenState] = useState(false);
  const previousFocus = useRef<HTMLElement | null>(null);
  const setOpen = (nextOpen: boolean) => {
    if (nextOpen && !open && document.activeElement instanceof HTMLElement) previousFocus.current = document.activeElement;
    setOpenState(nextOpen);
  };
  const restoreFocus = () => {
    const element = previousFocus.current;
    if (element?.isConnected) element.focus({ preventScroll: true });
  };

  useEffect(() => {
    try {
      const saved = parseSensoryPreferences(window.localStorage.getItem(SENSORY_STORAGE_KEY));
      if (saved) setPreferences(saved);
    } catch { setStorageAvailable(false); }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setSystemReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    setReady(true);
    return () => media.removeEventListener("change", sync);
  }, []);

  const behavior = sensoryBehavior(preferences.mode, systemReducedMotion);
  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.dataset["sensory"] = preferences.mode;
    root.dataset["textSize"] = preferences.textSize;
    root.dataset["reducedMotion"] = String(behavior.reducedMotion);
    root.dataset["readableFont"] = String(usesReadableFont(preferences));
    try { window.localStorage.setItem(SENSORY_STORAGE_KEY, JSON.stringify(preferences)); }
    catch { setStorageAvailable(false); }
  }, [preferences, ready, behavior.reducedMotion]);

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.code !== "KeyA" || event.repeat) return;
      event.preventDefault();
      if (!open && document.activeElement instanceof HTMLElement) previousFocus.current = document.activeElement;
      setOpenState((value) => !value);
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [open]);

  const update = (next: SensoryPreferences) => {
    setPreferences(next);
    const mode = SENSORY_MODES.find((item) => item.id === next.mode);
    announce(`Sintonía: ${mode?.name ?? next.mode}. Texto ${next.textSize === "normal" ? "normal" : next.textSize === "large" ? "grande" : "extra grande"}. ${usesReadableFont(next) ? "Tipografía de alta legibilidad activada." : "Tipografía original."}`);
  };
  return <SensoryContext.Provider value={{ preferences, ...behavior, ready, open, setOpen, restoreFocus, storageAvailable, update }}>{children}</SensoryContext.Provider>;
}

export const useSensory = () => useContext(SensoryContext);
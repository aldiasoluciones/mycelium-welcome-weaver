import { useEffect, useRef } from "react";
import { PRIMARY_NAVIGATION, type PrimaryDestination } from "@/lib/navigation";

export type NavigationShortcut = PrimaryDestination;

type ShortcutEvent = Pick<KeyboardEvent, "code" | "altKey" | "ctrlKey" | "metaKey" | "shiftKey" | "repeat">;

function modified(event: ShortcutEvent) {
  return event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.repeat;
}

export function navigationShortcut(event: ShortcutEvent): NavigationShortcut | null {
  if (!modified(event)) return null;
  const index = ["Digit1", "Digit2", "Digit3"].indexOf(event.code);
  return PRIMARY_NAVIGATION[index]?.to ?? null;
}

function dialogIsOpen() {
  return Boolean(document.querySelector('[role="dialog"][data-state="open"]'));
}

export function useNavigationShortcuts(navigate: (to: NavigationShortcut) => void) {
  const callback = useRef(navigate);
  callback.current = navigate;
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (dialogIsOpen()) return;
      const to = navigationShortcut(event);
      if (!to) return;
      event.preventDefault();
      callback.current(to);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}

type InteractionHandlers = {
  onMicrophone: () => void;
  onSpeech: () => void;
  onCancel: () => void;
};

export function useInteractionShortcuts(handlers: InteractionHandlers) {
  const current = useRef(handlers);
  current.current = handlers;
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (dialogIsOpen()) return;
      if (event.code === "Escape" && !event.altKey && !event.ctrlKey && !event.metaKey && !event.repeat) {
        event.preventDefault();
        current.current.onCancel();
        return;
      }
      if (!modified(event)) return;
      if (event.code === "KeyM") {
        event.preventDefault();
        current.current.onMicrophone();
      } else if (event.code === "KeyS") {
        event.preventDefault();
        current.current.onSpeech();
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}

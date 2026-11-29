import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { navigationShortcut, useInteractionShortcuts } from "@/hooks/use-interaction-shortcuts";

afterEach(cleanup);

const base = { altKey: true, ctrlKey: false, metaKey: false, shiftKey: false, repeat: false };

describe("Atajos de interacción", () => {
  it.each([
    ["Digit1", "/asistente"],
    ["Digit2", "/pulsos"],
    ["Digit3", "/vault"],
  ] as const)("abre el destino principal con Alt+%s", (code, destination) => {
    expect(navigationShortcut({ ...base, code })).toBe(destination);
  });

  it("no convierte teclas sin Alt ni repeticiones en navegación", () => {
    expect(navigationShortcut({ ...base, code: "Digit1", altKey: false })).toBeNull();
    expect(navigationShortcut({ ...base, code: "Digit1", repeat: true })).toBeNull();
    expect(navigationShortcut({ ...base, code: "KeyM" })).toBeNull();
  });

  it("activa micrófono, pausa y cancelación con sus atajos", () => {
    const handlers = { onMicrophone: vi.fn(), onSpeech: vi.fn(), onCancel: vi.fn() };
    renderHook(() => useInteractionShortcuts(handlers));
    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyM", altKey: true, cancelable: true })));
    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyS", altKey: true, cancelable: true })));
    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape", cancelable: true })));
    expect(handlers.onMicrophone).toHaveBeenCalledTimes(1);
    expect(handlers.onSpeech).toHaveBeenCalledTimes(1);
    expect(handlers.onCancel).toHaveBeenCalledTimes(1);
  });

  it("no controla la voz mientras un diálogo está abierto", () => {
    const handlers = { onMicrophone: vi.fn(), onSpeech: vi.fn(), onCancel: vi.fn() };
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("data-state", "open");
    document.body.appendChild(dialog);
    renderHook(() => useInteractionShortcuts(handlers));
    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyM", altKey: true, cancelable: true })));
    expect(handlers.onMicrophone).not.toHaveBeenCalled();
    dialog.remove();
  });
});

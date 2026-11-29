import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AnnouncementsProvider, useAnnouncements } from "@/hooks/use-announcements";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("delivers repeated announcements without producing app audio", () => {
  const audio = vi.fn();
  const speak = vi.fn();
  vi.stubGlobal("Audio", audio);
  vi.stubGlobal("speechSynthesis", { speak });
  const { result } = renderHook(useAnnouncements, { wrapper: AnnouncementsProvider });
  act(() => result.current.announce("Guardado"));
  const first = document.querySelector('[role="status"] span');
  act(() => result.current.announce("Guardado"));
  expect(document.querySelector('[role="status"] span')).not.toBe(first);
  expect(audio).not.toHaveBeenCalled();
  expect(speak).not.toHaveBeenCalled();
});
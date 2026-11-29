import { describe, expect, it } from "vitest";
import { captionsVisible, sentenceAtBoundary } from "@/lib/voice-captions";
import { parseSensoryPreferences } from "@/lib/sensory";

describe("caption preferences", () => {
  it("shows automatic captions only for an active conversation when audio is allowed", () => {
    expect(captionsVisible("auto", true, false)).toBe(false);
    expect(captionsVisible("auto", true, true)).toBe(true);
  });
  it("keeps full text available without audio even when idle", () => {
    expect(captionsVisible("auto", false, false)).toBe(true);
  });
  it("honors permanent and disabled visibility", () => {
    expect(captionsVisible("always", true, false)).toBe(true);
    expect(captionsVisible("off", false, true)).toBe(false);
  });
  it("restores caption choices without breaking older preferences", () => {
    expect(parseSensoryPreferences('{"mode":"visual","textSize":"large","captions":"always"}')?.captions).toBe("always");
    expect(parseSensoryPreferences('{"mode":"standard","textSize":"normal"}')).toEqual({ mode: "standard", textSize: "normal" });
    expect(parseSensoryPreferences('{"mode":"standard","textSize":"normal","captions":"invalid"}')).toBeNull();
  });
  it("uses browser character boundaries rather than a reading timer", () => {
    const text = "El Vault es la fuente. Conserva cada versión.";
    expect(sentenceAtBoundary(text, 0)).toBe("El Vault es la fuente.");
    expect(sentenceAtBoundary(text, text.indexOf("Conserva"))).toBe("Conserva cada versión.");
  });
});
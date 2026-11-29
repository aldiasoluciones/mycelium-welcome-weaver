import { describe, expect, it } from "vitest";
import { careResult, parsePrivateCare } from "@/lib/care";

describe("Private care check", () => {
  it("prioritizes support for any high fatigue response", () => {
    for (const field of ["rest", "body", "attention"] as const) {
      expect(careResult({ rest: "good", body: "good", attention: "good", [field]: "poor" }).level).toBe("support");
    }
  });
  it("suggests a pause for a mixed response", () => {
    expect(careResult({ rest: "good", body: "mixed", attention: "good" }).level).toBe("pause");
  });
  it("keeps the well state distinct from support", () => {
    expect(careResult({ rest: "good", body: "good", attention: "good" }).level).toBe("well");
  });
  it("rejects malformed or incomplete local check data", () => {
    expect(parsePrivateCare("{" )).toBeNull();
    expect(parsePrivateCare('{"rest":"good"}')).toBeNull();
    expect(parsePrivateCare('{"rest":"good","body":"good","attention":"poor"}')).toEqual({ rest: "good", body: "good", attention: "poor" });
  });
});
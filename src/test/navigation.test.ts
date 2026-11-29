import { describe, expect, it } from "vitest";
import { PRIMARY_NAVIGATION } from "@/lib/navigation";

describe("Navegación enfocada", () => {
  it("limita los destinos principales a Myko, Radar y Vault en ese orden", () => {
    expect(PRIMARY_NAVIGATION.map((item) => item.to)).toEqual(["/asistente", "/pulsos", "/vault"]);
  });
});
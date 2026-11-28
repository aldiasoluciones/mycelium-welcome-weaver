import { describe, expect, it } from "vitest";
import { prepareChatHistory } from "@/lib/chat-history";

describe("Assistant request history", () => {
  it("keeps the latest 20 messages after the eleventh exchange without deleting the visible conversation", () => {
    const messages = Array.from({ length: 23 }, (_, i) => ({ role: "user" as const, text: `Mensaje ${i}` }));
    const history = prepareChatHistory(messages);
    expect(history).toHaveLength(20);
    expect(history[0]?.text).toBe("Mensaje 3");
    expect(history.at(-1)?.text).toBe("Mensaje 22");
    expect(messages).toHaveLength(23);
  });
  it("respects the 4000-character server limit for each previous message", () => {
    const messages = [{ role: "assistant" as const, text: "a".repeat(4001) }];
    expect(prepareChatHistory(messages)[0]?.text).toHaveLength(4000);
    expect(messages[0]?.text).toHaveLength(4001);
  });
  it("preserves both roles and short conversation order", () => {
    const messages = [{ role: "user" as const, text: "Hola" }, { role: "assistant" as const, text: "¡Hola!" }];
    expect(prepareChatHistory(messages)).toEqual(messages);
  });
});
export const MAX_CHAT_HISTORY = 20;
export const MAX_CHAT_MESSAGE_LENGTH = 4000;

type ChatMessage = { role: "user" | "assistant"; text: string };

/** Limit only the request context; retain the complete conversation in the UI. */
export function prepareChatHistory(messages: readonly ChatMessage[]): ChatMessage[] {
  return messages.slice(-MAX_CHAT_HISTORY).map(({ role, text }) => ({
    role,
    text: text.slice(0, MAX_CHAT_MESSAGE_LENGTH),
  }));
}
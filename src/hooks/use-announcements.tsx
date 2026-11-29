import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

const AnnouncementsContext = createContext({ announce: (_text: string) => {} });

export function AnnouncementsProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState({ text: "", sequence: 0 });
  const announce = useCallback((text: string) => {
    setMessage((previous) => ({ text, sequence: previous.sequence + 1 }));
  }, []);
  return <AnnouncementsContext.Provider value={{ announce }}>
    {children}
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true" aria-relevant="additions text">
      <span key={message.sequence}>{message.text}</span>
    </div>
  </AnnouncementsContext.Provider>;
}

export const useAnnouncements = () => useContext(AnnouncementsContext);
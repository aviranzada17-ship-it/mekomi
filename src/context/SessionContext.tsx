import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase, ensureSession } from "../lib/supabaseClient";

interface SessionContextValue {
  userId: string | null;
  ready: boolean;
}

const SessionContext = createContext<SessionContextValue>({ userId: null, ready: false });

export function SessionProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    ensureSession().then((session) => {
      if (!active) return;
      setUserId(session?.user.id ?? null);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return <SessionContext.Provider value={{ userId, ready }}>{children}</SessionContext.Provider>;
}

export function useSession() {
  return useContext(SessionContext);
}

"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
type Install = { canInstall: boolean; installed: boolean; ios: boolean; install: () => Promise<void> };

const Ctx = createContext<Install>({ canInstall: false, installed: false, ios: false, install: async () => {} });
export const useInstall = () => useContext(Ctx);

export function InstallProvider({ children }: { children: ReactNode }) {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone);
    const onBip = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIPEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setEvt(null);
    };
    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const value = useMemo<Install>(
    () => ({
      canInstall: !!evt && !installed,
      installed,
      ios,
      install: async () => {
        if (!evt) return;
        await evt.prompt();
        await evt.userChoice;
        setEvt(null);
      },
    }),
    [evt, installed, ios],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

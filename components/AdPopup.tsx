"use client";
import { useEffect, useState } from "react";
import { Crown, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { TallyMarks } from "./TallyMarks";

const HOUR = 3_600_000;
const VIDEO = process.env.NEXT_PUBLIC_AD_VIDEO_URL ?? "";

/** Free plan: the Pro pop-up shows twice, at least an hour apart, then stops for good. */
export function AdPopup({ onUpgrade }: { onUpgrade: () => void }) {
  const { data, isPro, ready, actions } = useStore();
  const [open, setOpen] = useState(false);
  const { adsShown, lastAdAt } = data.settings;

  useEffect(() => {
    if (!ready || isPro || adsShown >= 2) return;
    const check = () => {
      const due = lastAdAt === 0 ? true : Date.now() - lastAdAt >= HOUR;
      if (due && !document.hidden) setOpen(true);
    };
    const first = setTimeout(check, lastAdAt === 0 ? 90_000 : 5_000);
    const poll = setInterval(check, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(poll);
    };
  }, [ready, isPro, adsShown, lastAdAt]);

  useEffect(() => {
    if (open) actions.updateSettings({ adsShown: adsShown + 1, lastAdAt: Date.now() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;
  const close = () => setOpen(false);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Tallyo Pro">
      <div className="scrim absolute inset-0 bg-black/55" onClick={close} />
      <div className="sheet relative w-full max-w-sm overflow-hidden rounded-[24px] bg-surface">
        <button className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-black/40 text-white" onClick={close} aria-label="Close"><X size={18} /></button>
        {VIDEO ? (
          <video src={VIDEO} className="aspect-video w-full bg-black object-cover" autoPlay muted loop playsInline />
        ) : (
          <div className="grid aspect-video place-items-center bg-hero text-white">
            <div className="text-center">
              <div className="mx-auto w-fit text-white"><TallyMarks count={10} height={52} /></div>
              <p className="mt-2 font-display text-xl font-bold">Never lose track of a sale</p>
            </div>
          </div>
        )}
        <div className="p-5">
          <h3 className="font-display text-xl font-bold">Tallyo Pro</h3>
          <p className="mt-1 text-sm text-muted">Unlimited receipt photos and unlimited Tally AI answers, with no more pop-ups.</p>
          <div className="mt-4 flex gap-2">
            <button className="btn flex-1" onClick={close}>Not now</button>
            <button className="btn btn-primary flex-1" onClick={() => { close(); onUpgrade(); }}><Crown size={16} /> See Pro</button>
          </div>
        </div>
      </div>
    </div>
  );
}

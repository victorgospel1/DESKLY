"use client";
import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export function Sheet({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="scrim absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`sheet safe-b relative flex max-h-[92dvh] w-full flex-col rounded-t-[28px] border-2 border-edge bg-bg shadow-[var(--shadow-float)] sm:rounded-[28px] ${wide ? "sm:max-w-2xl" : "sm:max-w-md"}`}>
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line sm:hidden" aria-hidden />
        <div className="flex items-center justify-between px-6 pb-3 pt-4">
          <h2 className="font-display text-xl font-extrabold">{title}</h2>
          <button className="orb h-10 w-10" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="overflow-y-auto px-6 pb-6">{children}</div>
      </div>
    </div>
  );
}

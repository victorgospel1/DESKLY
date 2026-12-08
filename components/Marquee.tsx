"use client";
import { BookOpen, Calculator, Camera, CheckSquare, FileSpreadsheet, Gamepad2, Sparkles, Users } from "lucide-react";

const ITEMS = [
  { href: "#/scan", label: "Scan receipt", Icon: Camera },
  { href: "#/tools", label: "Calculators", Icon: Calculator },
  { href: "#/tools", label: "Import Excel", Icon: FileSpreadsheet },
  { href: "#/ai", label: "Ask Tally AI", Icon: Sparkles },
  { href: "#/ledger", label: "Ledger", Icon: BookOpen },
  { href: "#/tasks", label: "Tasks", Icon: CheckSquare },
  { href: "#/teams", label: "Teams", Icon: Users },
  { href: "#/games", label: "Games", Icon: Gamepad2 },
];

/** A slow strip of quick tools. Two copies side by side make the loop seamless; the second is hidden from screen readers. */
export function Marquee() {
  const row = (hidden: boolean) =>
    ITEMS.map(({ href, label, Icon }) => (
      <a key={(hidden ? "b" : "a") + label} href={href} tabIndex={hidden ? -1 : undefined} aria-hidden={hidden || undefined} className="chip pop !min-h-11 gap-2 !px-4 font-semibold">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-on-accent"><Icon size={13} /></span>
        {label}
      </a>
    ));
  return (
    <div className="marquee -mx-4 py-2 lg:mx-0" aria-label="Quick tools">
      <div className="marquee-track px-2">{row(false)}{row(true)}</div>
    </div>
  );
}

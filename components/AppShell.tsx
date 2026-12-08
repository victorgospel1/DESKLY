"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutGrid,
  ReceiptText,
  Wallet,
  Users,
  BarChart3,
  Settings,
  HelpCircle,
  Search,
  ArrowRight,
  Bell,
} from "lucide-react";
import Modal from "./Modal";
import Popover from "./Popover";

const main = [
  { href: "/", label: "Overview", icon: LayoutGrid },
  { href: "/sales", label: "Sales", icon: ReceiptText },
  { href: "/expenses", label: "Expenses", icon: Wallet },
  { href: "/customers", label: "Customers & Debts", icon: Users },
  { href: "/reports", label: "Reports", icon: BarChart3 },
];

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 place-items-center rounded-full bg-brand text-lg font-extrabold text-white">t</div>
      <span className="text-lg font-bold tracking-tight text-white">tallyo</span>
    </div>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [help, setHelp] = useState(false);
  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  const navItem = (href: string, label: string, Icon: typeof LayoutGrid) => (
    <Link
      key={href}
      href={href}
      className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
        isActive(href) ? "bg-brand text-white" : "text-neutral-300 hover:bg-white/10"
      }`}
    >
      <Icon size={18} strokeWidth={1.75} />
      {label}
    </Link>
  );

  return (
    <div className="min-h-screen lg:flex lg:p-3 lg:gap-3 bg-ink">
      {/* Sidebar (desktop) */}
      <aside className="hidden w-64 shrink-0 flex-col px-3 py-4 lg:flex">
        <div className="px-2 pb-6">
          <Logo />
        </div>
        <div className="mb-6 flex items-center gap-2 rounded-full bg-ink-2 px-4 py-2.5 text-sm text-neutral-400">
          <Search size={16} />
          <span className="flex-1">Search here...</span>
          <kbd className="rounded-md bg-white/10 px-1.5 py-0.5 text-xs">⌘K</kbd>
        </div>

        <p className="mb-2 px-4 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Main menu</p>
        <nav className="flex flex-col gap-1">{main.map((n) => navItem(n.href, n.label, n.icon))}</nav>

        <p className="mb-2 mt-6 px-4 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Settings</p>
        <nav className="flex flex-col gap-1">
          {navItem("/settings", "Settings", Settings)}
          <button
            onClick={() => setHelp(true)}
            className="flex items-center gap-3 rounded-full px-4 py-2.5 text-left text-sm font-medium text-neutral-300 transition-colors hover:bg-white/10"
          >
            <HelpCircle size={18} strokeWidth={1.75} />
            Help Centre
          </button>
        </nav>

        <div className="mt-auto rounded-2xl bg-ink-2 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Due today</p>
          <div className="mt-1 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-white">Mama Ngozi pays</p>
              <p className="text-xs text-neutral-400">₦85,000 balance</p>
            </div>
            <Link href="/customers" aria-label="Open customers" className="grid h-8 w-8 place-items-center rounded-full bg-brand text-white">
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="flex items-center justify-between px-4 py-3 lg:hidden">
        <Logo />
        <Popover
          trigger={(toggle) => (
            <button onClick={toggle} aria-label="Notifications" className="grid h-9 w-9 place-items-center rounded-full bg-ink-2 text-white">
              <Bell size={16} />
            </button>
          )}
        >
          <p className="text-sm font-semibold">Notifications</p>
          <p className="mt-1 text-sm text-neutral-600">Mama Ngozi's ₦85,000 is due today.</p>
        </Popover>
      </header>

      <main className="min-h-[calc(100vh-64px)] flex-1 rounded-t-3xl bg-white pb-24 lg:min-h-0 lg:rounded-3xl lg:pb-0">
        {children}
      </main>

      {/* Mobile bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-white/10 bg-ink px-2 py-2 lg:hidden">
        {main.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-medium ${
              isActive(href) ? "text-white" : "text-neutral-400"
            }`}
          >
            <span className={`grid h-7 w-12 place-items-center rounded-full ${isActive(href) ? "bg-brand" : ""}`}>
              <Icon size={18} strokeWidth={1.75} />
            </span>
            {label.split(" ")[0]}
          </Link>
        ))}
      </nav>

      <Modal title="Help Centre" open={help} onClose={() => setHelp(false)}>
        <ul className="space-y-2 text-sm">
          <li className="rounded-xl border-2 border-black p-3">How do I record a sale on credit?</li>
          <li className="rounded-xl border-2 border-black p-3">How do I see who owes me money?</li>
          <li className="rounded-xl border-2 border-black p-3">How do I export a monthly report?</li>
        </ul>
        <button
          onClick={() => setHelp(false)}
          className="mt-4 w-full rounded-full bg-black py-2.5 text-sm font-semibold text-white"
        >
          Close
        </button>
      </Modal>
    </div>
  );
}

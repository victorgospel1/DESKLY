"use client";
import { Bell, ChevronRight } from "lucide-react";
import Link from "next/link";
import Popover from "./Popover";

export default function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>

      <div className="hidden items-center gap-3 lg:flex">
        <Popover
          trigger={(toggle) => (
            <button
              onClick={toggle}
              aria-label="Notifications"
              className="grid h-10 w-10 place-items-center rounded-full bg-neutral-100 hover:bg-neutral-200"
            >
              <Bell size={17} />
            </button>
          )}
        >
          <p className="text-sm font-bold">Notifications</p>
          <ul className="mt-2 space-y-2 text-sm">
            <li className="rounded-xl border-2 border-black p-2.5">Mama Ngozi's ₦85,000 is due today.</li>
            <li className="rounded-xl border-2 border-black p-2.5">Supplier payment due tomorrow.</li>
          </ul>
        </Popover>

        <Popover
          trigger={(toggle) => (
            <button onClick={toggle} className="flex items-center gap-3 rounded-full pr-1 text-left">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-black text-sm font-bold text-white">V</span>
              <span className="leading-tight">
                <span className="block text-sm font-semibold">Victor</span>
                <span className="block text-xs text-muted">Nexbyte Store</span>
              </span>
            </button>
          )}
        >
          <Link href="/settings" className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium hover:bg-neutral-100">
            Account settings <ChevronRight size={16} />
          </Link>
          <button className="mt-1 w-full rounded-xl px-3 py-2 text-left text-sm font-medium hover:bg-neutral-100">
            Sign out
          </button>
        </Popover>
      </div>
    </div>
  );
}

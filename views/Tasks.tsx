"use client";
import { useMemo, useState } from "react";
import { Bell, Check, Plus, Trash2 } from "lucide-react";
import { useLive, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { taskBuckets } from "@/lib/stats";
import { prettyDue } from "@/lib/format";
import { Empty, PageHead } from "@/components/PageHead";
import type { Task } from "@/lib/types";

export function TasksView() {
  const { actions } = useStore();
  const { tasks } = useLive();
  const ui = useUI();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [perm, setPerm] = useState<NotificationPermission | "none">(typeof Notification !== "undefined" ? Notification.permission : "none");
  const b = useMemo(() => taskBuckets(tasks), [tasks]);

  const add = () => {
    if (!title.trim()) return;
    actions.saveTask({ title: title.trim(), due: due || undefined });
    setTitle("");
    setDue("");
  };

  const ask = async () => {
    if (typeof Notification === "undefined") return ui.toast("This browser can't show notifications");
    const p = await Notification.requestPermission();
    setPerm(p);
    ui.toast(p === "granted" ? "Reminders are on" : "Notifications are blocked in browser settings");
  };

  const Group = ({ name, items, tone = "" }: { name: string; items: Task[]; tone?: string }) =>
    items.length === 0 ? null : (
      <section>
        <h2 className={`mb-2 px-1 text-sm font-semibold ${tone || "text-muted"}`}>{name}</h2>
        <ul className="space-y-2">
          {items.map((t) => (
            <li key={t.id} className="row flex items-center gap-3 p-3">
              <button className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition ${t.done ? "border-ink bg-accent text-on-accent" : "border-ink/25 hover:border-ink"}`} onClick={() => actions.toggleTask(t.id)} aria-label={t.done ? "Mark not done" : "Mark done"}>
                {t.done && <Check size={16} />}
              </button>
              <div className="min-w-0 flex-1">
                <p className={`truncate font-medium ${t.done ? "text-muted line-through" : ""}`}>{t.title}</p>
                {t.due && <p className="text-xs text-muted">{prettyDue(t.due)}</p>}
              </div>
              <button className="btn btn-sm !w-9 !px-0 text-muted" onClick={() => actions.deleteTask(t.id)} aria-label={`Delete ${t.title}`}><Trash2 size={16} /></button>
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <div>
      <PageHead title="Tasks" sub="Things to do, with reminders when they're due." />
      <div className="panel mb-5 space-y-3 p-4">
        <div className="flex gap-2">
          <input className="input" placeholder="Add a task, e.g. Collect money from Mrs. Ade" value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} aria-label="Task title" />
          <button className="btn btn-primary shrink-0" onClick={add} disabled={!title.trim()}><Plus size={18} /> <span className="hidden sm:inline">Add</span></button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-muted">Due <input type="datetime-local" className="input !min-h-10 !w-auto" value={due} onChange={(e) => setDue(e.target.value)} /></label>
          {perm !== "granted" && <button className="btn btn-sm" onClick={ask}><Bell size={15} /> Turn on reminders</button>}
        </div>
      </div>

      {tasks.length === 0 ? (
        <Empty title="No tasks" hint="Add something you need to do today. Give it a time to get a reminder." />
      ) : (
        <div className="space-y-5">
          <Group name="Overdue" items={b.overdue} tone="text-loss" />
          <Group name="Today" items={b.today} />
          <Group name="Later" items={b.later} />
          <Group name="No date" items={b.nodate} />
          <Group name="Done" items={b.done.slice(0, 10)} />
        </div>
      )}
      <p className="mt-6 text-xs text-muted">Reminders appear while Tallyo is open or installed and running. Alerts for a fully closed app need a push server, which this version does not include.</p>
    </div>
  );
}

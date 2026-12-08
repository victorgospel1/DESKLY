import { Entry, Task } from "./types";
import { addDays, isoDate, monthKey } from "./format";

export function computeStats(entries: Entry[], now = new Date()) {
  const thisM = monthKey(now);
  const lastM = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  const today = isoDate(now);
  let inM = 0, outM = 0, inLast = 0, outLast = 0, todaySales = 0, todayCount = 0, yesterdaySales = 0;
  const yesterday = isoDate(addDays(now, -1));
  const owedToMe = new Map<string, number>();
  const iOwe = new Map<string, number>();
  const cats = new Map<string, number>();
  for (const e of entries) {
    const mk = e.date.slice(0, 7);
    if (mk === thisM) {
      if (e.type === "sale") inM += e.amount;
      else {
        outM += e.amount;
        cats.set(e.category || "Other", (cats.get(e.category || "Other") ?? 0) + e.amount);
      }
    } else if (mk === lastM) {
      if (e.type === "sale") inLast += e.amount;
      else outLast += e.amount;
    }
    if (e.date === today && e.type === "sale") {
      todaySales += e.amount;
      todayCount++;
    }
    if (e.date === yesterday && e.type === "sale") yesterdaySales += e.amount;
    if (!e.paid) {
      const map = e.type === "sale" ? owedToMe : iOwe;
      const k = e.party || "Unnamed";
      map.set(k, (map.get(k) ?? 0) + e.amount);
    }
  }
  const list = (m: Map<string, number>) => [...m.entries()].map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(now, i - 6);
    const iso = isoDate(d);
    let inn = 0, out = 0;
    for (const e of entries) if (e.date === iso) e.type === "sale" ? (inn += e.amount) : (out += e.amount);
    return { iso, label: d.toLocaleDateString("en-NG", { weekday: "short" }), inn, out };
  });
  const owedList = list(owedToMe), oweList = list(iOwe);
  return {
    inM, outM, netM: inM - outM, inLast, outLast, netLast: inLast - outLast,
    todaySales, todayCount, yesterdaySales,
    owedList, oweList,
    owedTotal: owedList.reduce((s, x) => s + x.amount, 0),
    oweTotal: oweList.reduce((s, x) => s + x.amount, 0),
    topCats: [...cats.entries()].map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount).slice(0, 5),
    days,
  };
}
export type Stats = ReturnType<typeof computeStats>;

export function taskBuckets(tasks: Task[], now = new Date()) {
  const open = tasks.filter((t) => !t.done);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const overdue = open.filter((t) => t.due && new Date(t.due) < now);
  const today = open.filter((t) => t.due && new Date(t.due) >= now && new Date(t.due) <= end);
  const later = open.filter((t) => t.due && new Date(t.due) > end);
  const nodate = open.filter((t) => !t.due);
  const sortDue = (a: Task, b: Task) => (a.due ?? "").localeCompare(b.due ?? "");
  return { overdue: overdue.sort(sortDue), today: today.sort(sortDue), later: later.sort(sortDue), nodate, done: tasks.filter((t) => t.done) };
}

/** Plain-text summary sent to Tally AI so answers use the person's real numbers. */
export function aiContext(entries: Entry[], tasks: Task[], profession: string) {
  const s = computeStats(entries);
  const recent = [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 25);
  return [
    `Profession: ${profession}`,
    `This month: sales ₦${s.inM}, expenses ₦${s.outM}, net ₦${s.netM}. Last month: sales ₦${s.inLast}, expenses ₦${s.outLast}, net ₦${s.netLast}.`,
    `Owed to the user: ₦${s.owedTotal} (${s.owedList.slice(0, 8).map((x) => `${x.name} ₦${x.amount}`).join(", ") || "nobody"}).`,
    `User owes: ₦${s.oweTotal} (${s.oweList.slice(0, 8).map((x) => `${x.name} ₦${x.amount}`).join(", ") || "nobody"}).`,
    `Top expense categories this month: ${s.topCats.map((x) => `${x.name} ₦${x.amount}`).join(", ") || "none"}.`,
    `Open tasks: ${tasks.filter((t) => !t.done).length}.`,
    `Recent entries (newest first):`,
    ...recent.map((e) => `- ${e.date} ${e.type} ₦${e.amount} ${e.category}${e.party ? ` (${e.party})` : ""}${e.paid ? "" : " UNPAID"}${e.note ? `: ${e.note}` : ""}`),
  ].join("\n");
}

/** One point per day for the last n days: sales in, expenses out. */
export function dailySeries(entries: Entry[], n: number, now = new Date()) {
  const idx = new Map<string, { inn: number; out: number }>();
  for (const e of entries) {
    const r = idx.get(e.date) ?? { inn: 0, out: 0 };
    if (e.type === "sale") r.inn += e.amount; else r.out += e.amount;
    idx.set(e.date, r);
  }
  return Array.from({ length: n }, (_, i) => {
    const d = addDays(now, i - (n - 1));
    const iso = isoDate(d);
    const r = idx.get(iso) ?? { inn: 0, out: 0 };
    return { iso, date: d, ...r };
  });
}

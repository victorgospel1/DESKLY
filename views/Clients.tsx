"use client";
import { useMemo, useState } from "react";
import { MessageCircle, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useLive, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { naira, waLink } from "@/lib/format";
import { Sheet } from "@/components/Sheet";
import { Empty, PageHead } from "@/components/PageHead";

type Row = { name: string; phone: string; owes: number; sales: number; saved: boolean };

/** People you sell to. Names come from your sales; saving one here adds a phone number for WhatsApp reminders. */
export function ClientsView() {
  const { data, actions } = useStore();
  const { entries } = useLive();
  const ui = useUI();
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<{ name: string; phone: string; isNew: boolean } | null>(null);
  const st = data.settings;

  const rows: Row[] = useMemo(() => {
    const m = new Map<string, Row>();
    const key = (n: string) => n.trim().toLowerCase();
    for (const c of st.clients) m.set(key(c.name), { name: c.name, phone: c.phone ?? "", owes: 0, sales: 0, saved: true });
    for (const e of entries) {
      if (e.type !== "sale" || !e.party.trim()) continue;
      const r = m.get(key(e.party)) ?? { name: e.party.trim(), phone: "", owes: 0, sales: 0, saved: false };
      r.sales += e.amount;
      if (!e.paid) r.owes += e.amount;
      m.set(key(e.party), r);
    }
    return [...m.values()].sort((a, b) => b.owes - a.owes || b.sales - a.sales || a.name.localeCompare(b.name));
  }, [entries, st.clients]);

  const shown = rows.filter((r) => !q.trim() || r.name.toLowerCase().includes(q.trim().toLowerCase()));
  const who = data.profile?.businessName || data.profile?.name || "me";

  const save = () => {
    if (!edit || !edit.name.trim()) return;
    const rest = st.clients.filter((c) => c.name.toLowerCase() !== edit.name.trim().toLowerCase());
    actions.updateSettings({ clients: [...rest, { name: edit.name.trim(), phone: edit.phone.trim() || undefined }] });
    setEdit(null);
    ui.toast("Client saved");
  };

  return (
    <div>
      <PageHead title="Clients" sub="Saved once, used for sales and credit tracking." actions={<button className="btn btn-primary" onClick={() => setEdit({ name: "", phone: "", isNew: true })}><Plus size={16} /> Add client</button>} />
      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <input className="input !rounded-full !pl-10" placeholder="Search clients" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search clients" />
      </div>

      {shown.length === 0 ? (
        <Empty title={rows.length ? "No match" : "No clients yet"} hint={rows.length ? "Try another name." : "Add one here, or type a customer name when you record a sale and they appear automatically."} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((r) => (
            <li key={r.name} className="panel p-4">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-sm font-bold text-bg">{r.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{r.name}</p>
                  <p className="num text-xs text-muted">{r.phone || "No phone yet"}</p>
                </div>
                {r.owes > 0 ? <span className="num rounded-full border-2 border-edge bg-accent px-2.5 py-0.5 text-xs font-bold text-on-accent">Owes {naira(r.owes, true)}</span> : <span className="rounded-full border-2 border-edge bg-lime px-2.5 py-0.5 text-xs font-bold text-on-lime">Settled</span>}
              </div>
              <p className="num mt-3 text-xs text-muted">Total sales: <b className="text-ink">{naira(r.sales)}</b></p>
              <div className="mt-3 flex items-center gap-2">
                <button className="btn btn-dark btn-sm" onClick={() => ui.openEntry({ type: "sale", party: r.name })}><Plus size={14} /> Record sale</button>
                <span className="flex-1" />
                {r.phone && <a className="orb h-9 w-9 !bg-[#25d366] !text-[#06280f]" href={waLink(r.phone, r.owes > 0 ? `Hi ${r.name}, a friendly reminder that ${naira(r.owes)} is still outstanding with ${who}. Thank you!` : `Hi ${r.name}`)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${r.name}`}><MessageCircle size={16} /></a>}
                <button className="orb h-9 w-9" onClick={() => setEdit({ name: r.name, phone: r.phone, isNew: false })} aria-label={`Edit ${r.name}`}><Pencil size={15} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit?.isNew ? "Add client" : "Edit client"}>
        {edit && (
          <div className="space-y-4">
            <div><span className="label">Name</span><input className="input" value={edit.name} disabled={!edit.isNew} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder="Mrs Bello" autoFocus={edit.isNew} /></div>
            <div><span className="label">WhatsApp number</span><input className="input" type="tel" inputMode="tel" value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} placeholder="0803 123 4567" autoFocus={!edit.isNew} /></div>
            <div className="flex gap-2">
              {!edit.isNew && st.clients.some((c) => c.name.toLowerCase() === edit.name.toLowerCase()) && <button className="btn btn-danger" aria-label="Remove saved number" onClick={() => { actions.updateSettings({ clients: st.clients.filter((c) => c.name.toLowerCase() !== edit.name.toLowerCase()) }); setEdit(null); }}><Trash2 size={16} /></button>}
              <button className="btn btn-primary flex-1" disabled={!edit.name.trim()} onClick={save}>Save client</button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

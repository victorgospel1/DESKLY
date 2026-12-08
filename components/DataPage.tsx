"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import Topbar from "./Topbar";
import Modal from "./Modal";

type Row = Record<string, string | number> & { id: number };
type Col = { key: string; label: string; money?: boolean; align?: "right" };
type FieldDef = { key: string; label: string; type?: "text" | "number" };

const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

export default function DataPage({
  title,
  subtitle,
  addLabel,
  columns,
  initial,
  fields,
}: {
  title: string;
  subtitle: string;
  addLabel: string;
  columns: Col[];
  initial: Row[];
  fields: FieldDef[];
}) {
  const [rows, setRows] = useState<Row[]>(initial);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const row: Row = { id: Date.now() };
    for (const c of columns) {
      const f = fields.find((x) => x.key === c.key);
      const v = form[c.key] ?? "";
      row[c.key] = f?.type === "number" ? Number(v || 0) : v || (c.key === "date" ? "Today" : "");
    }
    setRows([row, ...rows]);
    setForm({});
    setOpen(false);
  };

  return (
    <div className="p-5 sm:p-8">
      <Topbar title={title} subtitle={subtitle} />
      <div className="mt-6 flex justify-end">
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          <Plus size={16} /> {addLabel}
        </button>
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
              {columns.map((c) => (
                <th key={c.key} className={`px-5 py-3 font-semibold ${c.align === "right" || c.money ? "text-right" : ""}`}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-line last:border-0 hover:bg-neutral-50">
                {columns.map((c) => (
                  <td key={c.key} className={`px-5 py-3 ${c.money ? "text-right font-semibold" : ""}`}>
                    {c.money ? naira(Number(r[c.key])) : r[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal title={addLabel} open={open} onClose={() => setOpen(false)}>
        <form onSubmit={save} className="space-y-3">
          {fields.map((f) => (
            <label key={f.key} className="block text-sm font-semibold">
              {f.label}
              <input
                className="field mt-1 font-normal"
                type={f.type ?? "text"}
                value={form[f.key] ?? ""}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                required
              />
            </label>
          ))}
          <button type="submit" className="mt-2 w-full rounded-full bg-black py-2.5 text-sm font-semibold text-white">
            Save
          </button>
        </form>
      </Modal>
    </div>
  );
}

"use client";
import { useMemo, useState, type ReactNode } from "react";
import { FileSpreadsheet, Upload } from "lucide-react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { groupDigits, isoDate, naira, parseAmount, pad } from "@/lib/format";
import { PageHead } from "@/components/PageHead";

const n = (s: string) => parseAmount(s);

function Calc({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section className="panel p-5">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      <p className="mb-4 text-sm text-muted">{hint}</p>
      {children}
    </section>
  );
}
function Field({ label, value, set, suffix }: { label: string; value: string; set: (v: string) => void; suffix?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="relative">
        <input inputMode="decimal" className="input num" value={value} onChange={(e) => set(groupDigits(e.target.value))} placeholder="0" />
        {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">{suffix}</span>}
      </div>
    </label>
  );
}
const Out = ({ rows }: { rows: [string, string][] }) => (
  <dl className="mt-4 space-y-1.5 rounded-xl bg-raised p-3">
    {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 text-sm"><dt className="text-muted">{k}</dt><dd className="num font-bold">{v}</dd></div>)}
  </dl>
);

function Margin() {
  const [cost, setCost] = useState(""), [sell, setSell] = useState("");
  const c = n(cost), s = n(sell), p = s - c;
  return <Calc title="Profit and margin" hint="Cost price and selling price.">
    <div className="grid grid-cols-2 gap-3"><Field label="Cost (₦)" value={cost} set={setCost} /><Field label="Selling price (₦)" value={sell} set={setSell} /></div>
    <Out rows={[["Profit per item", naira(p)], ["Margin", s ? `${((p / s) * 100).toFixed(1)}%` : "0%"], ["Markup", c ? `${((p / c) * 100).toFixed(1)}%` : "0%"]]} /></Calc>;
}
function Price() {
  const [cost, setCost] = useState(""), [pct, setPct] = useState("30");
  const c = n(cost), m = n(pct);
  return <Calc title="What price should I set?" hint="Add the profit you want on top of your cost.">
    <div className="grid grid-cols-2 gap-3"><Field label="Cost (₦)" value={cost} set={setCost} /><Field label="Markup" value={pct} set={setPct} suffix="%" /></div>
    <Out rows={[["Selling price", naira(c * (1 + m / 100))], ["Profit", naira(c * (m / 100))]]} /></Calc>;
}
function Vat() {
  const [amt, setAmt] = useState(""), [rate, setRate] = useState("7.5"), [incl, setIncl] = useState(false);
  const a = n(amt), r = n(rate) / 100;
  const net = incl ? a / (1 + r) : a, vat = net * r;
  return <Calc title="VAT" hint="Nigeria's standard rate is 7.5%.">
    <div className="grid grid-cols-2 gap-3"><Field label="Amount (₦)" value={amt} set={setAmt} /><Field label="Rate" value={rate} set={setRate} suffix="%" /></div>
    <div className="seg mt-3 grid-cols-2">{[false, true].map((v) => <button key={String(v)} aria-pressed={incl === v} onClick={() => setIncl(v)} >{v ? "Includes VAT" : "Excludes VAT"}</button>)}</div>
    <Out rows={[["Before VAT", naira(net)], ["VAT", naira(vat)], ["Total", naira(net + vat)]]} /></Calc>;
}
function Discount() {
  const [price, setPrice] = useState(""), [pct, setPct] = useState("10");
  const p = n(price), d = p * (n(pct) / 100);
  return <Calc title="Discount" hint="See the new price and what you give up.">
    <div className="grid grid-cols-2 gap-3"><Field label="Price (₦)" value={price} set={setPrice} /><Field label="Discount" value={pct} set={setPct} suffix="%" /></div>
    <Out rows={[["Customer pays", naira(p - d)], ["You give up", naira(d)]]} /></Calc>;
}
function Loan() {
  const [amt, setAmt] = useState(""), [rate, setRate] = useState(""), [months, setMonths] = useState("12");
  const P = n(amt), r = n(rate) / 100 / 12, N = Math.max(1, Math.round(n(months)));
  const pay = r === 0 ? P / N : (P * r) / (1 - Math.pow(1 + r, -N));
  return <Calc title="Loan repayment" hint="Monthly payment on a reducing balance.">
    <div className="grid grid-cols-3 gap-3"><Field label="Amount (₦)" value={amt} set={setAmt} /><Field label="Rate a year" value={rate} set={setRate} suffix="%" /><Field label="Months" value={months} set={setMonths} /></div>
    <Out rows={[["Monthly payment", naira(P ? pay : 0)], ["Total repaid", naira(P ? pay * N : 0)], ["Interest", naira(P ? pay * N - P : 0)]]} /></Calc>;
}
function BreakEven() {
  const [fixed, setFixed] = useState(""), [price, setPrice] = useState(""), [vc, setVc] = useState("");
  const per = n(price) - n(vc);
  return <Calc title="Break-even" hint="How many sales before you start making profit.">
    <div className="grid grid-cols-3 gap-3"><Field label="Fixed costs (₦)" value={fixed} set={setFixed} /><Field label="Price (₦)" value={price} set={setPrice} /><Field label="Cost each (₦)" value={vc} set={setVc} /></div>
    <Out rows={[["Units to break even", per > 0 ? String(Math.ceil(n(fixed) / per)) : "Price must be above cost"], ["Revenue needed", per > 0 ? naira(Math.ceil(n(fixed) / per) * n(price)) : "-"]]} /></Calc>;
}

/* ---------- spreadsheet import ---------- */
type Grid = unknown[][];
const guess = (headers: string[], re: RegExp) => headers.findIndex((h) => re.test(h));
function toIso(v: unknown): string {
  if (v instanceof Date && !isNaN(+v)) return `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())}`;
  const s = String(v ?? "").trim();
  const m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if (m) {
    const y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    return `${y}-${pad(+m[2])}-${pad(+m[1])}`; // day first, as is usual in Nigeria
  }
  const t = Date.parse(s);
  return isNaN(t) ? isoDate() : isoDate(new Date(t));
}

function Importer() {
  const { actions } = useStore();
  const ui = useUI();
  const [grid, setGrid] = useState<Grid>([]);
  const [fileName, setFileName] = useState("");
  const [map, setMap] = useState({ date: -1, amount: -1, note: -1, type: -1, party: -1 });
  const [defType, setDefType] = useState<"sale" | "expense">("sale");
  const [negExpense, setNegExpense] = useState(true);
  const [err, setErr] = useState("");

  const headers = useMemo(() => (grid[0] ?? []).map((h) => String(h ?? "").trim()), [grid]);

  const load = async (f?: File) => {
    if (!f) return;
    setErr("");
    try {
      const XLSX = await import("xlsx");
      // CSV text is read raw so "12/10/2026" is not guessed as a US-style date (Dec 10).
      const wb = /\.csv$/i.test(f.name) ? XLSX.read(await f.text(), { type: "string", raw: true }) : XLSX.read(await f.arrayBuffer(), { type: "array", cellDates: true });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, raw: true, defval: "" }).filter((r) => r.some((c) => String(c).trim() !== ""));
      if (rows.length < 2) throw new Error("The first sheet needs a header row and at least one data row.");
      const hs = rows[0].map((h) => String(h ?? "").trim());
      setGrid(rows.slice(0, 5000));
      setFileName(f.name);
      setMap({
        date: guess(hs, /date|day|when/i),
        amount: guess(hs, /amount|total|price|value|sum|naira|₦|debit|credit/i),
        note: guess(hs, /desc|note|item|detail|narration|memo|particular|product/i),
        type: guess(hs, /^type$|kind|category/i),
        party: guess(hs, /customer|client|party|supplier|buyer|name/i),
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not read that file.");
    }
  };

  const parsed = useMemo(() => {
    if (map.amount < 0) return [];
    return grid.slice(1).flatMap((r) => {
      let a = typeof r[map.amount] === "number" ? (r[map.amount] as number) : parseAmount(String(r[map.amount] ?? ""));
      if (!a) return [];
      let type: "sale" | "expense" = defType;
      if (map.type >= 0) {
        const t = String(r[map.type] ?? "");
        if (/expense|debit|out|cost|purchase|spend/i.test(t)) type = "expense";
        else if (/sale|income|credit|revenue|in\b/i.test(t)) type = "sale";
      }
      if (a < 0 && negExpense) { type = "expense"; a = -a; }
      return [{ type, amount: Math.abs(a), date: map.date >= 0 ? toIso(r[map.date]) : isoDate(), note: map.note >= 0 ? String(r[map.note] ?? "") : "", party: map.party >= 0 ? String(r[map.party] ?? "") : "", category: "Imported", paid: true }];
    });
  }, [grid, map, defType, negExpense]);

  const Sel = ({ label, k }: { label: string; k: keyof typeof map }) => (
    <label className="block"><span className="label">{label}</span>
      <select className="input" value={map[k]} onChange={(e) => setMap({ ...map, [k]: Number(e.target.value) })}>
        <option value={-1}>Not in my file</option>
        {headers.map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}
      </select></label>
  );

  return (
    <section className="panel p-5">
      <h2 className="font-display text-lg font-bold">Import a spreadsheet</h2>
      <p className="mb-4 text-sm text-muted">Bring in sales or expenses from Excel or a CSV file. The first row must be column names.</p>
      <label className="btn w-full cursor-pointer sm:w-auto"><Upload size={17} /> Choose .xlsx, .xls or .csv
        <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={(e) => { load(e.target.files?.[0]); e.target.value = ""; }} /></label>
      {err && <p role="alert" className="mt-3 text-sm font-medium text-loss">{err}</p>}
      {grid.length > 0 && (
        <div className="mt-5 space-y-4">
          <p className="flex items-center gap-2 text-sm font-semibold"><FileSpreadsheet size={17} className="text-brand-ink" /> {fileName}, {grid.length - 1} rows</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Sel label="Amount column" k="amount" /><Sel label="Date column" k="date" /><Sel label="Note column" k="note" /><Sel label="Name column" k="party" /><Sel label="Sale or expense column" k="type" />
            <label className="block"><span className="label">When a row doesn't say</span>
              <select className="input" value={defType} onChange={(e) => setDefType(e.target.value as "sale" | "expense")}><option value="sale">Treat as sale</option><option value="expense">Treat as expense</option></select></label>
          </div>
          <label className="flex min-h-10 items-center gap-3 text-sm font-medium"><input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={negExpense} onChange={(e) => setNegExpense(e.target.checked)} /> Negative amounts are expenses</label>
          {map.amount < 0 ? <p className="text-sm text-muted">Pick the amount column to see a preview.</p> : (
            <>
              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full text-left text-sm"><thead className="bg-raised text-muted"><tr><th className="p-2">Date</th><th className="p-2">Type</th><th className="p-2">Amount</th><th className="p-2">Name</th><th className="p-2">Note</th></tr></thead>
                  <tbody>{parsed.slice(0, 5).map((r, i) => <tr key={i} className="border-t border-line"><td className="p-2">{r.date}</td><td className="p-2">{r.type}</td><td className="num p-2">{naira(r.amount)}</td><td className="p-2">{r.party}</td><td className="max-w-40 truncate p-2">{r.note}</td></tr>)}</tbody></table>
              </div>
              <button className="btn btn-primary w-full sm:w-auto" disabled={!parsed.length} onClick={() => { const c = actions.importEntries(parsed); setGrid([]); ui.toast(`${c} entries imported`); ui.go("ledger"); }}>Import {parsed.length} entries</button>
            </>
          )}
        </div>
      )}
    </section>
  );
}

export function ToolsView() {
  const [tab, setTab] = useState<"calc" | "import">("calc");
  return (
    <div>
      <PageHead title="Tools" sub="Quick calculators and spreadsheet import." />
      <div className="mb-5 flex gap-2">
        <button className="chip" aria-pressed={tab === "calc"} onClick={() => setTab("calc")}>Calculators</button>
        <button className="chip" aria-pressed={tab === "import"} onClick={() => setTab("import")}>Import spreadsheet</button>
      </div>
      {tab === "calc" ? <div className="grid gap-4 lg:grid-cols-2"><Margin /><Price /><Vat /><Discount /><Loan /><BreakEven /></div> : <Importer />}
    </div>
  );
}

export type Base = { id: string; updatedAt: number; deleted?: boolean };

export type Entry = Base & {
  type: "sale" | "expense";
  amount: number;
  category: string;
  note: string;
  party: string; // customer (sale) or supplier (expense)
  paid: boolean; // false = customer owes you / you owe supplier
  date: string; // yyyy-mm-dd
  receiptId?: string;
};

export type Receipt = Base & {
  image: string; // compressed data URL
  label: string;
  amount?: number;
  date: string;
  entryId?: string;
};

export type Task = Base & {
  title: string;
  due?: string; // yyyy-mm-ddTHH:mm
  done: boolean;
  notifiedAt?: number;
};

export type Profile = {
  name: string;
  profession: string;
  businessName: string;
  logo?: string;
  banner: string;
  updatedAt: number;
};

export type CardId =
  | "checklist" | "maths" | "kept" | "moneyIn" | "moneyOut" | "owed" | "margin"
  | "chase" | "goals" | "cashflow" | "tasks" | "recent" | "ai" | "spend" | "coming" | "plan";
/** w is the width in twelfths on a desktop; h (optional) is a minimum height in px the person pulled the corner to. */
export type CardLayout = { id: CardId; w: number; h?: number; hidden?: boolean };

export type Goal = { id: string; kind: "sales" | "clients"; target: number; start: string; by: string };
export type Client = { name: string; phone?: string };

export type SyncInfo = { token: string; email: string; name: string; lastPull: number; lastPush: number };

export type Settings = {
  theme: "system" | "light" | "dark";
  accent: string; // brand colour
  hero: "brand" | "black";
  cards: CardLayout[];
  monthlyTarget: number;
  goals: Goal[];
  spendLimit: number;
  clients: Client[];
  askedAi: boolean;
  checklistDismissed: boolean;
  tipDismissed: boolean;
  adsShown: number;
  lastAdAt: number;
  proUntil: number;
  sync: SyncInfo | null;
  best: { math: number; memory: number };
  installDismissed: boolean;
};

export type AppData = {
  profile: Profile | null;
  entries: Entry[];
  receipts: Receipt[];
  tasks: Task[];
  settings: Settings;
};

export const ACCENTS: { name: string; value: string }[] = [
  { name: "Indigo", value: "#3d34f5" },
  { name: "Blue", value: "#2457f5" },
  { name: "Emerald", value: "#0e8f63" },
  { name: "Crimson", value: "#cf3248" },
  { name: "Ink", value: "#111827" },
];

export const BANNERS = ["#3d34f5", "#b9f23a", "#ffe14d", "#111827", "#0e8f63", "#cf3248"];

export const WIDGET_META: Record<CardId, { title: string; w: number; half?: boolean }> = {
  checklist: { title: "Get started", w: 12 },
  maths: { title: "Tallyo did the maths", w: 12 },
  kept: { title: "Money you kept", w: 4 },
  moneyIn: { title: "Money in", w: 2, half: true },
  moneyOut: { title: "Money out", w: 2, half: true },
  owed: { title: "Owed to you", w: 2, half: true },
  margin: { title: "Profit margin", w: 2, half: true },
  chase: { title: "Who to chase", w: 8 },
  goals: { title: "Goals", w: 4 },
  cashflow: { title: "Cash flow", w: 8 },
  tasks: { title: "My tasks", w: 4 },
  recent: { title: "Recent activities", w: 8 },
  ai: { title: "Tally AI", w: 4 },
  spend: { title: "Monthly spending limit", w: 4 },
  coming: { title: "Coming up", w: 4 },
  plan: { title: "My account", w: 4 },
};

export const DEFAULT_CARDS: CardLayout[] = (
  ["checklist", "maths", "kept", "moneyIn", "moneyOut", "owed", "margin", "chase", "goals", "cashflow", "tasks", "recent", "ai", "spend", "coming", "plan"] as CardId[]
).map((id) => ({ id, w: WIDGET_META[id].w }));

export const DEFAULT_SETTINGS: Settings = {
  theme: "system",
  accent: ACCENTS[0].value,
  hero: "brand",
  cards: DEFAULT_CARDS,
  monthlyTarget: 0,
  goals: [],
  spendLimit: 0,
  clients: [],
  askedAi: false,
  checklistDismissed: false,
  tipDismissed: false,
  adsShown: 0,
  lastAdAt: 0,
  proUntil: 0,
  sync: null,
  best: { math: 0, memory: 0 },
  installDismissed: false,
};

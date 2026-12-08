// Mock data layer. Replace each export with a Convex query (useQuery(api.x.y))
// when wiring to the existing backend; component props stay the same.

export const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

export const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monthlySales = [380, 310, 200, 250, 360, 310, 420, 360, 170, 260, 360, 430]; // thousands
export const monthlyExpenses = [210, 190, 120, 150, 200, 170, 240, 190, 100, 150, 210, 230];

export const kpis = [
  { label: "Sales this month", value: 4_320_000, delta: 16, icon: "sales" },
  { label: "Expenses", value: 1_640_000, delta: -3, icon: "expense" },
  { label: "Profit", value: 2_680_000, delta: 6.8, icon: "profit" },
  { label: "Money owed to you", value: 745_000, delta: -8, icon: "owed" },
] as const;

export const paymentSplit = [
  { label: "Cash", pct: 48.5, delta: 4 },
  { label: "Transfer", pct: 36.25, delta: -2 },
  { label: "Credit", pct: 15.25, delta: -11 },
];

export const dues = [
  { id: 1, title: "Mama Ngozi pays balance", who: "Customer debt", when: "Today", amount: 85_000 },
  { id: 2, title: "Pay supplier: Ariyo Textiles", who: "Expense", when: "Tomorrow", amount: 240_000 },
  { id: 3, title: "Shop rent", who: "Expense", when: "Fri, 11 Dec", amount: 150_000 },
  { id: 4, title: "Chidi pays for 3 bales", who: "Customer debt", when: "Mon, 14 Dec", amount: 120_000 },
  { id: 5, title: "Restock count", who: "Task", when: "Tue, 15 Dec", amount: 0 },
];

export const salesRows = [
  { id: 1, date: "06 Dec", item: "Okrika bale (grade A)", customer: "Mama Ngozi", method: "Credit", amount: 85_000 },
  { id: 2, date: "06 Dec", item: "Ankara fabric x12", customer: "Walk-in", method: "Cash", amount: 54_000 },
  { id: 3, date: "05 Dec", item: "Jeans bundle", customer: "Chidi", method: "Transfer", amount: 120_000 },
  { id: 4, date: "05 Dec", item: "Children wear x20", customer: "Walk-in", method: "Cash", amount: 40_000 },
  { id: 5, date: "04 Dec", item: "Okrika bale (grade B)", customer: "Aisha", method: "Transfer", amount: 95_000 },
];

export const expenseRows = [
  { id: 1, date: "05 Dec", item: "Transport and loading", category: "Logistics", amount: 18_000 },
  { id: 2, date: "04 Dec", item: "Supplier: Ariyo Textiles", category: "Stock", amount: 240_000 },
  { id: 3, date: "02 Dec", item: "Shop electricity", category: "Utilities", amount: 12_500 },
  { id: 4, date: "01 Dec", item: "Shop rent", category: "Rent", amount: 150_000 },
];

export const customerRows = [
  { id: 1, name: "Mama Ngozi", phone: "0803 000 0001", owes: 85_000 },
  { id: 2, name: "Chidi", phone: "0803 000 0002", owes: 120_000 },
  { id: 3, name: "Aisha", phone: "0803 000 0003", owes: 0 },
  { id: 4, name: "Emeka", phone: "0803 000 0004", owes: 540_000 },
];

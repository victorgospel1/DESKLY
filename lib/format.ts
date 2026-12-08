export const naira = (n: number, compact = false) => {
  const sign = n < 0 ? "-" : "";
  const v = Math.abs(n);
  if (compact && v >= 1_000_000) return `${sign}₦${(v / 1_000_000).toFixed(v >= 10_000_000 ? 0 : 1)}M`;
  if (compact && v >= 10_000) return `${sign}₦${(v / 1000).toFixed(v >= 100_000 ? 0 : 1)}k`;
  return `${sign}₦${v.toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;
};

export const uid = () =>
  (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));

export const pad = (n: number) => String(n).padStart(2, "0");
export const isoDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export const prettyDate = (iso: string) => {
  const today = isoDate();
  if (iso === today) return "Today";
  if (iso === isoDate(addDays(new Date(), -1))) return "Yesterday";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" });
};

export const prettyDue = (due: string) => {
  const d = new Date(due);
  const t = d.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });
  return `${prettyDate(due.slice(0, 10))}, ${t}`;
};

export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export const parseAmount = (s: string) => {
  const n = parseFloat(String(s).replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

export const groupDigits = (s: string) => {
  const clean = s.replace(/[^0-9.]/g, "");
  const [i, ...rest] = clean.split(".");
  const head = i.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return rest.length ? `${head}.${rest.join("").slice(0, 2)}` : head;
};

export function downloadFile(name: string, content: string, type = "text/plain") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function compressImage(file: File, maxW = 900, quality = 0.72): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error("Could not read this image"));
      i.src = url;
    });
    const scale = Math.min(1, maxW / img.width);
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Digits-only WhatsApp number. Nigerian numbers starting with 0 become 234…. */
export function waNumber(phone: string) {
  const d = phone.replace(/[^\d]/g, "");
  if (!d) return "";
  if (phone.trim().startsWith("+")) return d;
  if (d.startsWith("0")) return "234" + d.slice(1);
  return d;
}
export const waLink = (phone: string, text: string) => `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;
export const daysBetween = (fromIso: string, to = new Date()) => {
  const a = new Date(fromIso + "T00:00:00").getTime();
  const b = new Date(isoDate(to) + "T00:00:00").getTime();
  return Math.max(0, Math.round((b - a) / 86_400_000));
};

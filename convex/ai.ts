import { action } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { internal } from "./_generated/api";
import { DAY } from "./lib";

const clean = (k?: string) => (k || "").trim().replace(/^["']|["']$/g, "").replace(/\\+$/, "").trim();
const MODEL = process.env.ANTHROPIC_MODEL || "claude-haiku-4-5-20251001";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";

// Picks the AI provider. AI_PROVIDER=gemini|anthropic wins; otherwise use whichever key exists (Gemini first, it's free).
function provider(): "gemini" | "anthropic" {
  const want = clean(process.env.AI_PROVIDER).toLowerCase();
  if (want === "gemini" || want === "google") return "gemini";
  if (want === "anthropic" || want === "claude") return "anthropic";
  if (clean(process.env.GEMINI_API_KEY)) return "gemini";
  return "anthropic";
}

// One message format for the app: { role, content } where content is text or [{type:"image"|"text"}] (Anthropic style).
async function callAI(system: string, messages: any[], maxTokens = 900): Promise<string> {
  return provider() === "gemini" ? callGemini(system, messages, maxTokens) : callClaude(system, messages, maxTokens);
}

async function callGemini(system: string, messages: any[], maxTokens: number): Promise<string> {
  const key = clean(process.env.GEMINI_API_KEY);
  if (!key) throw new ConvexError("The assistant isn't configured yet (missing GEMINI_API_KEY).");
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: typeof m.content === "string" ? [{ text: m.content }] : m.content.map((c: any) =>
      c.type === "image" ? { inline_data: { mime_type: c.source.media_type, data: c.source.data } } : { text: c.text }),
  }));
  const body = JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: { maxOutputTokens: Math.max(maxTokens, 2048), temperature: 0.4 } });
  // Free Gemini models are often "overloaded" (503). Retry, then fall back through other free models.
  const models = [...new Set([clean(process.env.GEMINI_MODEL), "gemini-2.5-flash", "gemini-flash-latest", "gemini-2.5-flash-lite", "gemini-2.0-flash"].filter(Boolean))];
  let res: Response | null = null, text = "", used = models[0];
  outer: for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      used = model;
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key }, body,
      });
      if (res.ok) break outer;
      text = await res.text();
      console.error("Gemini error", model, res.status, text.slice(0, 500));
      if (res.status === 401 || res.status === 403 || (res.status === 400 && /API_KEY|API key/i.test(text))) break outer; // bad key: no point retrying
      if (res.status === 404 || res.status === 400) break; // try next model
      if (attempt === 0 && res.status >= 500) await new Promise((r) => setTimeout(r, 1200));
      else break;
    }
  }
  if (!res || !res.ok) {
    const st = res ? res.status : 0;
    const why =
      st === 401 || st === 403 || /API_KEY_INVALID|API key not valid|API_KEY/i.test(text) ? "The Gemini key was rejected. Check GEMINI_API_KEY in your Convex settings (get one at aistudio.google.com → Get API key)." :
      st === 404 ? `No Gemini model was available (last tried "${used}"). Set GEMINI_MODEL in Convex, e.g. gemini-2.5-flash.` :
      st === 429 ? "The free Gemini limit was reached for now. Wait a minute (or until tomorrow) and try again." :
      st >= 500 ? "Google's AI is overloaded right now. Try again in a minute." : `The AI request failed (Gemini error ${st}).`;
    throw new ConvexError(why + " Your credit was refunded.");
  }
  const data: any = await res.json();
  const cand = data.candidates?.[0];
  const out = (cand?.content?.parts || []).map((p: any) => p.text || "").join("").trim();
  if (!out) throw new ConvexError((cand?.finishReason === "SAFETY" || data.promptFeedback?.blockReason ? "The AI declined to answer that one. Try rephrasing." : "The AI returned an empty answer. Try again.") + " Your credit was refunded.");
  return out;
}

async function callClaude(system: string, messages: any[], maxTokens = 900): Promise<string> {
  // Tidy the key: people often paste it with quotes, spaces or a trailing backslash.
  const key = clean(process.env.ANTHROPIC_API_KEY);
  if (!key) throw new ConvexError("The assistant isn't configured yet (missing ANTHROPIC_API_KEY or GEMINI_API_KEY).");
  const body = JSON.stringify({ model: MODEL, max_tokens: maxTokens, system, messages });
  const base = { "anthropic-version": "2023-06-01", "content-type": "application/json" };
  const send = (headers: Record<string, string>) => fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { ...base, ...headers }, body });
  // Standard API keys (sk-ant-api03-…) use x-api-key. Newer key styles may need a Bearer token, so try that if the first is refused.
  let res = await send({ "x-api-key": key });
  if ((res.status === 401 || res.status === 403) && !key.startsWith("sk-ant-api")) res = await send({ authorization: `Bearer ${key}` });
  if (!res.ok) {
    const text = await res.text();
    console.error("Anthropic error", res.status, text.slice(0, 500));
    const why =
      res.status === 401 || res.status === 403 ? "The AI key was rejected. Check ANTHROPIC_API_KEY in your Convex settings (it should be a key from platform.claude.com → API keys)." :
      res.status === 404 || /model/i.test(text) && res.status === 400 ? `The AI model "${MODEL}" isn't available on your account. Set ANTHROPIC_MODEL in Convex to a model you can use.` :
      res.status === 402 || /credit|billing|balance/i.test(text) ? "Your Anthropic account is out of credit. Add billing at platform.claude.com." :
      res.status === 429 ? "Too many AI requests right now. Wait a minute and try again." :
      res.status >= 500 ? "The AI service is busy. Try again in a moment." : `The AI request failed (error ${res.status}).`;
    throw new ConvexError(why + " Your credit was refunded.");
  }
  const data: any = await res.json();
  return (data.content || []).map((b: any) => (b.type === "text" ? b.text : "")).join("").trim();
}

async function charged<T>(ctx: any, token: string, tool: string, fn: (user: any) => Promise<T>): Promise<T> {
  const user: any = await ctx.runQuery(internal.users.byToken, { token });
  if (!user) throw new ConvexError("UNAUTHENTICATED");
  if (user.locked) throw new ConvexError("LOCKED");
  const pay: any = await ctx.runMutation(internal.usage.consume, { userId: user._id, tool });
  try { return await fn(user); }
  catch (e) { await ctx.runMutation(internal.usage.refund, { userId: user._id, tool, via: pay.via, cost: pay.cost }); throw e; }
}

// Chat bubble: answers questions from the user's own ledger, orders and receipts
export const chat = action({
  args: {
    token: v.string(),
    messages: v.array(v.object({ role: v.union(v.literal("user"), v.literal("assistant")), content: v.string() })),
    context: v.optional(v.string()), // e.g. a summary of an Excel file being analysed
  },
  handler: async (ctx, a): Promise<{ text: string }> => {
    const msgs = a.messages.slice(-10).map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
    if (!msgs.length || msgs[msgs.length - 1].role !== "user") throw new ConvexError("Ask a question first.");
    return await charged(ctx, a.token, "ai", async (user) => {
      const data: any = await ctx.runQuery(internal.ledger.summaryForUser, { userId: user._id, from: Date.now() - 90 * DAY, to: Date.now() });
      const records: any = await ctx.runQuery(internal.records.forAI, { userId: user._id });
      const s = data.summary;
      const compact = {
        business: data.business,
        period: `${new Date(s.range.from).toDateString()} to today${s.range.limited ? " (free plan: last 30 days only)" : ""}`,
        totals: s.totals, previousPeriod: s.previous, today: s.today,
        salesByMonthOrDay: s.series.filter((x: any) => x.sales || x.expenses),
        topItems: s.topItems, expenseCategories: s.expenseCats, paymentMethods: s.methods,
        salesByWeekday: { Sun: s.weekdays[0], Mon: s.weekdays[1], Tue: s.weekdays[2], Wed: s.weekdays[3], Thu: s.weekdays[4], Fri: s.weekdays[5], Sat: s.weekdays[6] },
        customersWhoOweYou: s.owedToYou, totalOwedToYou: s.owedTotal, peopleYouOwe: s.youOwe, totalYouOwe: s.youOweTotal,
        orders: s.orders, recentEntries: data.recentEntries, recentReceipts: data.recentReceipts,
        jobSpecificRecords: records,
      };
      const system =
        "You are Tally AI, the assistant inside Deckly, for a working professional or small business owner in Nigeria (they may be a trader, tailor, programmer, tutor, driver, farmer and so on). Amounts are in Naira (₦). " +
        "Answer using ONLY the business data below and any extra context provided. Be specific with numbers, names and dates. " +
        "Keep answers short and scannable (a few sentences, or a short list with **bold** key figures), plain and friendly. When asked to write a document, write it fully in Markdown with headings. If the data doesn't contain the answer, say so and suggest what to record in Deckly. " +
        "Never invent figures. Format money like ₦12,500.\n\nBUSINESS DATA:\n" + JSON.stringify(compact) +
        (a.context ? "\n\nWORKSPACE CONTEXT (tasks, docs, sections, clients, products, sheets, files; plus any skill instructions):\n" + a.context.slice(0, 16000) : "");
      return { text: await callAI(system, msgs, 1800) };
    });
  },
});

// Reads a receipt photo end to end: shop details, every line item, totals, payment and the full printed text
const num = (x: any) => { const n = typeof x === "number" ? x : Number(String(x ?? "").replace(/[^0-9.\-]/g, "")); return Number.isFinite(n) && n !== 0 ? n : undefined; };
const str = (x: any, max = 200) => (typeof x === "string" && x.trim() ? x.trim().slice(0, max) : undefined);
export const readReceipt = action({
  args: { token: v.string(), storageId: v.id("_storage") },
  handler: async (ctx, a): Promise<any> => {
    return await charged(ctx, a.token, "receipt", async () => {
      const blob = await ctx.storage.get(a.storageId);
      if (!blob) throw new ConvexError("Photo not found.");
      if (blob.size > 5 * 1024 * 1024) throw new ConvexError("Photo is too large to read (max 5 MB).");
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      const media = /png/.test(blob.type) ? "image/png" : /webp/.test(blob.type) ? "image/webp" : "image/jpeg";
      const text = await callAI(
        "You read photos of receipts, invoices and POS slips from Nigerian businesses and transcribe them exactly. Reply with JSON only, no prose, no code fences.",
        [{ role: "user", content: [
          { type: "image", source: { type: "base64", media_type: media, data: btoa(bin) } },
          { type: "text", text: `Read everything on this receipt and return JSON with exactly these keys:
{"vendor": string|null, "address": string|null, "phone": string|null,
 "date": "YYYY-MM-DD"|null, "time": "HH:MM"|null, "receiptNo": string|null,
 "items": [{"name": string, "qty": number|null, "unitPrice": number|null, "total": number|null}],
 "subtotal": number|null, "tax": number|null, "discount": number|null, "total": number|null (the amount actually paid, in Naira, digits only),
 "payment": "Cash"|"Transfer"|"POS / card"|"Other"|null,
 "category": one of ["Stock / inventory","Rent","Salaries","Transport","Fuel & generator","Electricity","Data & airtime","Marketing","Repairs","Food","Other"]|null,
 "kind": "expense"|"sale",
 "text": string (every line of text printed on the receipt, top to bottom, separated by \\n)}
Numbers are plain numbers without commas or currency signs. Use null for anything you cannot read. If it is not a receipt, return nulls and an empty items list.` },
        ] }],
        2000
      );
      let j: any;
      try { j = JSON.parse(text.replace(/```json|```/g, "").trim().replace(/^[^{]*/, "").replace(/[^}]*$/, "")); }
      catch { throw new ConvexError("Couldn't read that receipt. Try a clearer, flatter photo."); }
      const items = (Array.isArray(j.items) ? j.items : []).slice(0, 80).map((it: any) => ({ name: str(it?.name, 120) || "Item", qty: num(it?.qty), unitPrice: num(it?.unitPrice), total: num(it?.total) }));
      const total = num(j.total) ?? (items.length ? items.reduce((s: number, it: any) => s + (it.total ?? (it.qty || 1) * (it.unitPrice || 0)), 0) || undefined : undefined);
      return {
        vendor: str(j.vendor, 120), amount: total, date: /^\d{4}-\d{2}-\d{2}$/.test(j.date || "") ? j.date : undefined,
        category: str(j.category, 60), kind: j.kind === "sale" ? "sale" : "expense",
        text: str(j.text, 6000),
        details: { address: str(j.address), phone: str(j.phone, 40), time: str(j.time, 10), receiptNo: str(j.receiptNo, 60), items,
          subtotal: num(j.subtotal), tax: num(j.tax), discount: num(j.discount), payment: str(j.payment, 30) },
      };
    });
  },
});

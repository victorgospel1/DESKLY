import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";
const CATS = ["Stock purchase", "Packaging", "Rent", "Transport", "Data & airtime", "Electricity", "Salaries", "Fabric", "Ingredients", "Fuel", "Hosting & domains", "Software & tools", "Other"];

const SYSTEM = `You are Tally AI, the assistant inside Tallyo, a money-tracking app for small businesses and professionals in Nigeria and West Africa.
Answer using ONLY the data provided below. Amounts are in naira (₦). Be brief and practical: short sentences, plain words, at most 120 words.
If the data does not contain the answer, say so and say what to record to find out. Never invent numbers. Do not give legal or tax advice beyond general pointers.`;

async function gemini(body: unknown) {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key.startsWith("PLACEHOLDER")) return { status: 503, error: "Tally AI is not set up yet. Add GEMINI_API_KEY to .env.local." };
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify(body),
  });
  if (!res.ok) return { status: 502, error: res.status === 429 ? "Tally AI is busy. Try again in a minute." : "Tally AI could not answer right now." };
  const j = await res.json();
  const text: string = j?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
  return { status: 200, text };
}

export async function POST(req: NextRequest) {
  let b: { mode?: string; messages?: { role: string; text: string }[]; context?: string; image?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }

  if (b.mode === "receipt") {
    const m = /^data:(image\/\w+);base64,(.+)$/.exec(b.image ?? "");
    if (!m || m[2].length > 2_000_000) return NextResponse.json({ error: "Send a photo under 1.5 MB." }, { status: 400 });
    const r = await gemini({
      contents: [{ role: "user", parts: [
        { text: `Read this receipt. Reply with JSON only: {"vendor": string|null, "amount": number|null (the final total paid, digits only), "date": "YYYY-MM-DD"|null, "category": one of ${JSON.stringify(CATS)}|null}.` },
        { inline_data: { mime_type: m[1], data: m[2] } },
      ] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0 },
    });
    if (r.error) return NextResponse.json({ error: r.error }, { status: r.status });
    try { return NextResponse.json(JSON.parse(r.text!)); } catch { return NextResponse.json({ error: "Could not read this receipt. Type the details in." }, { status: 422 }); }
  }

  const msgs = (b.messages ?? []).slice(-10).map((m) => ({ role: m.role === "model" ? "model" : "user", parts: [{ text: String(m.text).slice(0, 1500) }] }));
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return NextResponse.json({ error: "Ask a question first." }, { status: 400 });
  const r = await gemini({
    systemInstruction: { parts: [{ text: `${SYSTEM}\n\nUSER DATA:\n${String(b.context ?? "").slice(0, 7000)}` }] },
    contents: msgs,
    generationConfig: { temperature: 0.4, maxOutputTokens: 500 },
  });
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status });
  return NextResponse.json({ text: r.text || "I could not find an answer in your data." });
}

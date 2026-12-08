"use client";
import { useRef } from "react";
import { ImagePlus, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { compressImage } from "@/lib/format";
import { PROFESSIONS } from "@/lib/professions";
import { BANNERS } from "@/lib/types";
import { PageHead } from "@/components/PageHead";

export function ProfileView() {
  const { data, actions, isPro } = useStore();
  const ui = useUI();
  const p = data.profile!;
  const file = useRef<HTMLInputElement>(null);
  const dark = ["#101828", "#2457f5", "#0e8f63", "#cf3248", "#5a3fd6"].includes(p.banner);

  return (
    <div>
      <PageHead title="Profile" />
      <div className="panel mb-5 overflow-hidden">
        <div className="h-28" style={{ background: p.banner }} />
        <div className="flex items-end gap-4 px-5 pb-5">
          <div className="-mt-10 grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-surface bg-accent font-display text-3xl font-semibold text-on-accent">
            {p.logo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.logo} alt="Your logo" className="h-full w-full object-cover" /> : p.name[0]?.toUpperCase()}
          </div>
          <div className="min-w-0 pb-1"><p className="truncate font-display text-xl font-bold">{p.businessName || p.name}</p>
            <p className="text-sm text-muted">{isPro ? "Tallyo Pro" : "Free plan"}{dark ? "" : ""}</p></div>
        </div>
      </div>

      <div className="panel max-w-xl space-y-4 p-5">
        <div><label className="label" htmlFor="pn">Your name</label><input id="pn" className="input" value={p.name} onChange={(e) => actions.updateProfile({ name: e.target.value })} /></div>
        <div><label className="label" htmlFor="pb">Business or brand</label><input id="pb" className="input" value={p.businessName} onChange={(e) => actions.updateProfile({ businessName: e.target.value })} /></div>
        <div><label className="label" htmlFor="pp">What you do</label>
          <select id="pp" className="input" value={p.profession} onChange={(e) => actions.updateProfile({ profession: e.target.value })}>{PROFESSIONS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select>
          <p className="mt-1 text-xs text-muted">Changes the categories offered when you add entries. Existing entries stay as they are.</p></div>
        <div>
          <span className="label">Logo</span>
          <div className="flex gap-2">
            <button className="btn" onClick={() => file.current?.click()}><ImagePlus size={17} /> {p.logo ? "Change logo" : "Upload logo"}</button>
            {p.logo && <button className="btn" onClick={() => actions.updateProfile({ logo: undefined })}><X size={17} /> Remove</button>}
          </div>
          <input ref={file} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { actions.updateProfile({ logo: await compressImage(f, 300, 0.8) }); } catch { ui.toast("Could not read that image"); } e.target.value = ""; }} />
        </div>
        <div>
          <span className="label">Banner colour</span>
          <div className="flex flex-wrap gap-2">{BANNERS.map((c) => <button key={c} onClick={() => actions.updateProfile({ banner: c })} aria-label={`Banner ${c}`} aria-pressed={p.banner === c} className={`h-10 w-10 rounded-full border-2 ${p.banner === c ? "border-ink" : "border-transparent"}`} style={{ background: c }} />)}</div>
        </div>
      </div>
    </div>
  );
}

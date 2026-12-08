"use client";
import { useRef, useState } from "react";
import { Bell, Check, Download, RefreshCw, Trash2, Upload } from "lucide-react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { useInstall } from "@/lib/install";
import { cloudEnabled } from "@/lib/cloud";
import { downloadFile, isoDate } from "@/lib/format";
import { ACCENTS } from "@/lib/types";
import { AuthForm } from "@/components/AuthForm";
import { PageHead } from "@/components/PageHead";

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="panel p-5"><h2 className="mb-3 font-display text-lg font-bold">{title}</h2>{children}</section>;
}

export function SettingsView() {
  const { data, actions, syncing, syncError, online } = useStore();
  const ui = useUI();
  const { canInstall, installed, ios, install } = useInstall();
  const s = data.settings;
  const imp = useRef<HTMLInputElement>(null);
  const [confirm, setConfirm] = useState(false);
  const perm = typeof Notification !== "undefined" ? Notification.permission : "denied";

  return (
    <div>
      <PageHead title="Settings" />
      <div className="grid max-w-3xl gap-4">
        <Block title="Appearance">
          <div className="seg grid-cols-3">
            {(["system", "light", "dark"] as const).map((t) => <button key={t} aria-pressed={s.theme === t} onClick={() => actions.updateSettings({ theme: t })}>{t[0].toUpperCase() + t.slice(1)}</button>)}
          </div>
          <span className="label mt-4">Brand colour</span>
          <div className="flex flex-wrap gap-2">
            {ACCENTS.map((a) => <button key={a.value} onClick={() => actions.updateSettings({ accent: a.value })} aria-label={a.name} aria-pressed={s.accent === a.value} className="grid h-10 w-10 place-items-center rounded-full text-white border-2 border-edge" style={{ background: a.value }}>{s.accent === a.value && <Check size={18} />}</button>)}
          </div>
        </Block>

        <Block title="Install on this device">
          {installed ? <p className="text-sm text-muted">Tallyo is installed here. Open it from your home screen, Start menu or desktop.</p>
            : canInstall ? <><p className="mb-3 text-sm text-muted">Opens in its own window with no browser bar, and works offline.</p><button className="btn btn-primary" onClick={install}><Download size={17} /> Install Tallyo</button></>
            : ios ? <p className="text-sm text-muted">On iPhone or iPad: tap the Share button in Safari, then choose Add to Home Screen.</p>
            : <p className="text-sm text-muted">On a PC: in Chrome or Edge, click the install icon at the right of the address bar, or open the browser menu and choose Install Tallyo. On Android: open the browser menu and choose Install app.</p>}
        </Block>

        <Block title="Backup and sync">
          {!cloudEnabled ? (
            <p className="text-sm text-muted">Your data is saved on this device only. To back it up and use it on your phone and PC together, connect the cloud (see the README, step 2).</p>
          ) : s.sync ? (
            <div className="space-y-3">
              <p className="text-sm">Signed in as <b>{s.sync.email}</b>. {!online ? "Offline. Changes will sync when you reconnect." : syncing ? "Syncing…" : syncError ? "" : "Everything is backed up."}</p>
              {syncError && <p role="alert" className="text-sm font-medium text-loss">{syncError}</p>}
              <div className="flex gap-2">
                <button className="btn" onClick={() => actions.syncNow().then(() => ui.toast("Sync finished"))} disabled={syncing}><RefreshCw size={16} /> Sync now</button>
                <button className="btn" onClick={() => actions.setSession(null)}>Sign out</button>
              </div>
            </div>
          ) : (
            <div className="max-w-sm"><p className="mb-3 text-sm text-muted">Create an account to back up your data and use Tallyo on your phone and PC. Everything keeps working offline.</p><AuthForm /></div>
          )}
        </Block>

        <Block title="Reminders">
          <p className="mb-3 text-sm text-muted">Get a notification when a task is due.</p>
          {perm === "granted" ? <p className="text-sm font-semibold text-gain">Notifications are on.</p> : <button className="btn" onClick={async () => { const p = await Notification.requestPermission(); ui.toast(p === "granted" ? "Reminders are on" : "Notifications are blocked in browser settings"); }}><Bell size={16} /> Turn on notifications</button>}
        </Block>

        <Block title="Your data">
          <div className="flex flex-wrap gap-2">
            <button className="btn" onClick={() => downloadFile(`tallyo-backup-${isoDate()}.json`, actions.exportAll(), "application/json")}><Download size={16} /> Download backup</button>
            <button className="btn" onClick={() => imp.current?.click()}><Upload size={16} /> Restore from backup</button>
            <input ref={imp} type="file" accept="application/json,.json" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { actions.importAll(await f.text()); ui.toast("Backup restored"); } catch (er) { ui.toast(er instanceof Error ? er.message : "Could not restore that file"); } e.target.value = ""; }} />
          </div>
          <div className="mt-5 border-t border-line pt-4">
            {!confirm ? <button className="btn btn-danger btn-sm" onClick={() => setConfirm(true)}><Trash2 size={15} /> Erase everything on this device</button> : (
              <div className="space-y-2"><p className="text-sm font-medium">This deletes all entries, receipts and tasks on this device. Download a backup first.</p>
                <div className="flex gap-2"><button className="btn btn-sm" onClick={() => setConfirm(false)}>Keep my data</button><button className="btn btn-sm btn-danger" onClick={async () => { await actions.resetAll(); location.hash = "/home"; }}>Erase everything</button></div></div>
            )}
          </div>
        </Block>
      </div>
    </div>
  );
}

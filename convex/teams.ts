// Teams: invite people (they must accept), or let them request to join with your team code (you must approve).
// Share spreadsheets, files, charts and notes with a team. Each share is "view" or "edit".
import { query, mutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, clean, isPro } from "./lib";

const ROLES = ["admin", "member", "viewer"];
const COLORS = ["#3D2EFF", "#FF6B2C", "#E0177A", "#14B8A0", "#0E0E10", "#8A2BFF"];
const LIMITS = { free: { teams: 1, members: 5 }, pro: { teams: 10, members: 50 } };
const lim = (u: any) => (isPro(u) ? LIMITS.pro : LIMITS.free);
const normEmail = (e: string) => (e || "").trim().toLowerCase();
function teamCode() {
  const c = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let s = "";
  for (const b of crypto.getRandomValues(new Uint8Array(4))) s += c[b % c.length];
  return "TLY-" + s;
}

// The signed-in user's membership row in a team (or null)
export async function membership(ctx: any, teamId: any, userId: any) {
  const rows = await ctx.db.query("teamMembers").withIndex("by_team", (q: any) => q.eq("teamId", teamId)).collect();
  return rows.find((m: any) => m.userId === userId && m.status === "active") || null;
}
async function requireMember(ctx: any, teamId: any, u: any, roles?: string[]) {
  const team = await ctx.db.get(teamId);
  if (!team) throw new ConvexError("Team not found.");
  const m = await membership(ctx, teamId, u._id);
  if (!m) throw new ConvexError("You're not in this team.");
  if (roles && !roles.includes(m.role)) throw new ConvexError("Only the team owner or an admin can do that.");
  return { team, m };
}
// Can this user open a shared item (sheet/file) through one of their teams? need = "view" | "edit"
export async function sharedAccess(ctx: any, userId: any, refId: string, need: "view" | "edit") {
  const posts = await ctx.db.query("teamPosts").withIndex("by_ref", (q: any) => q.eq("refId", refId)).collect();
  for (const p of posts) {
    const m = await membership(ctx, p.teamId, userId);
    if (!m) continue;
    if (need === "view") return true;
    if (p.permission === "edit" && m.role !== "viewer") return true;
  }
  return false;
}
async function notify(ctx: any, userId: any, title: string, body: string, link?: string) {
  if (!userId) return;
  await ctx.db.insert("notifications", { userId, title: title.slice(0, 120), body: body.slice(0, 300), link, read: false, createdAt: Date.now() });
}
async function members(ctx: any, teamId: any) {
  return await ctx.db.query("teamMembers").withIndex("by_team", (q: any) => q.eq("teamId", teamId)).collect();
}

// ---------- queries ----------
export const mine = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const u = await requireUser(ctx, token);
    const rows = await ctx.db.query("teamMembers").withIndex("by_user", (q) => q.eq("userId", u._id)).collect();
    const byEmail = await ctx.db.query("teamMembers").withIndex("by_email", (q) => q.eq("email", normEmail(u.email))).collect();
    const all = [...rows, ...byEmail.filter((r) => !r.userId)];
    const out: any[] = [], invites: any[] = [];
    for (const m of all) {
      const t = await ctx.db.get(m.teamId); if (!t) continue;
      const owner = await ctx.db.get(t.ownerId);
      const list = await members(ctx, t._id);
      const item = { _id: t._id, name: t.name, color: t.color, role: m.role, status: m.status, ownerName: owner?.name || "", count: list.filter((x) => x.status === "active").length,
        faces: (await Promise.all(list.filter((x) => x.status === "active").slice(0, 5).map(async (x) => (x.userId ? ((await ctx.db.get(x.userId)) as any)?.name : x.email) || "?"))) };
      if (m.status === "active") out.push(item); else if (m.status === "invited") invites.push({ ...item, memberId: m._id });
    }
    return { teams: out, invites };
  },
});

export const detail = query({
  args: { token: v.string(), teamId: v.id("teams") },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const { team, m } = await requireMember(ctx, a.teamId, u);
    const list = await members(ctx, team._id);
    const canManage = m.role === "owner" || m.role === "admin";
    const people = await Promise.all(list.filter((x) => canManage || x.status === "active").map(async (x) => {
      const pu: any = x.userId ? await ctx.db.get(x.userId) : null;
      return { _id: x._id, userId: x.userId ?? null, name: pu?.name || x.email, email: canManage ? x.email : undefined, role: x.role, status: x.status, me: x.userId === u._id, joinedAt: x.joinedAt ?? null };
    }));
    const posts = (await ctx.db.query("teamPosts").withIndex("by_team", (q) => q.eq("teamId", team._id)).order("desc").take(150));
    const feed = await Promise.all(posts.map(async (p) => {
      const au: any = await ctx.db.get(p.authorId);
      const base: any = { _id: p._id, kind: p.kind, title: p.title, body: p.body ?? "", permission: p.permission, createdAt: p.createdAt, updatedAt: p.updatedAt ?? null,
        author: au?.name || "Someone", mine: p.authorId === u._id, data: p.data ?? null, refId: p.refId ?? null, canEdit: p.permission === "edit" && m.role !== "viewer" || p.authorId === u._id || canManage };
      if (p.kind === "file" && p.refId) { const f: any = await ctx.db.get(p.refId as any).catch(() => null);
        base.file = f && f.storageId ? { name: f.name, size: f.size, type: f.type ?? "", url: await ctx.storage.getUrl(f.storageId) } : null; }
      if (p.kind === "sheet" && p.refId) { const s: any = await ctx.db.get(p.refId as any).catch(() => null);
        if (s) { let cells: any = {}; try { cells = JSON.parse(s.data || "{}").cells || {}; } catch {}
          const grid: string[][] = []; for (let r = 1; r <= 5; r++) { const row: string[] = []; for (let c = 0; c < 5; c++) row.push(String(cells[String.fromCharCode(65 + c) + r]?.v ?? "").slice(0, 24)); grid.push(row); }
          base.sheet = { rows: s.rows, cols: s.cols, updatedAt: s.updatedAt, grid }; } else base.sheet = null; }
      return base;
    }));
    return { team: { _id: team._id, name: team.name, color: team.color, code: canManage ? team.code : null, owner: team.ownerId === u._id }, me: { role: m.role }, people, feed,
      limits: lim(await ctx.db.get(team.ownerId)) };
  },
});

// ---------- teams ----------
export const create = mutation({
  args: { token: v.string(), name: v.string() },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const owned = await ctx.db.query("teams").withIndex("by_owner", (q) => q.eq("ownerId", u._id)).collect();
    if (owned.length >= lim(u).teams) throw new ConvexError(isPro(u) ? `You can have up to ${LIMITS.pro.teams} teams.` : "The Free plan has 1 team. Upgrade to Pro for up to 10 teams.");
    const name = clean(a.name, 60); if (!name) throw new ConvexError("Give your team a name.");
    let code = teamCode(); while (await ctx.db.query("teams").withIndex("by_code", (q) => q.eq("code", code)).first()) code = teamCode();
    const teamId = await ctx.db.insert("teams", { ownerId: u._id, name, color: COLORS[owned.length % COLORS.length], code, createdAt: Date.now() });
    await ctx.db.insert("teamMembers", { teamId, userId: u._id, email: normEmail(u.email), role: "owner", status: "active", createdAt: Date.now(), joinedAt: Date.now() });
    return teamId;
  },
});

export const rename = mutation({
  args: { token: v.string(), teamId: v.id("teams"), name: v.optional(v.string()), color: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token); await requireMember(ctx, a.teamId, u, ["owner", "admin"]);
    const patch: any = {}; if (a.name !== undefined) patch.name = clean(a.name, 60) || "Team"; if (a.color && /^#[0-9a-f]{6}$/i.test(a.color)) patch.color = a.color;
    await ctx.db.patch(a.teamId, patch);
  },
});

export const newCode = mutation({
  args: { token: v.string(), teamId: v.id("teams") },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token); await requireMember(ctx, a.teamId, u, ["owner", "admin"]);
    let code = teamCode(); while (await ctx.db.query("teams").withIndex("by_code", (q) => q.eq("code", code)).first()) code = teamCode();
    await ctx.db.patch(a.teamId, { code }); return code;
  },
});

export const remove = mutation({
  args: { token: v.string(), teamId: v.id("teams") },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token); const { team } = await requireMember(ctx, a.teamId, u, ["owner"]);
    for (const m of await members(ctx, team._id)) await ctx.db.delete(m._id);
    for (const p of await ctx.db.query("teamPosts").withIndex("by_team", (q) => q.eq("teamId", team._id)).collect()) await ctx.db.delete(p._id);
    await ctx.db.delete(team._id);
  },
});

// ---------- people ----------
export const invite = mutation({
  args: { token: v.string(), teamId: v.id("teams"), email: v.string(), role: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token); const { team } = await requireMember(ctx, a.teamId, u, ["owner", "admin"]);
    const email = normEmail(a.email); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ConvexError("Enter a valid email address.");
    const list = await members(ctx, team._id);
    if (list.some((m) => m.email === email)) throw new ConvexError("That person is already in this team or invited.");
    const owner: any = await ctx.db.get(team.ownerId);
    if (list.length >= lim(owner).members) throw new ConvexError(isPro(owner) ? `A team can have up to ${LIMITS.pro.members} people.` : "Free teams have up to 5 people. Upgrade to Pro for up to 50.");
    const role = ROLES.includes(a.role || "") ? a.role! : "member";
    const target = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", email)).unique();
    await ctx.db.insert("teamMembers", { teamId: team._id, userId: target?._id, email, role, status: "invited", invitedBy: u._id, createdAt: Date.now() });
    if (target) await notify(ctx, target._id, `${u.name} invited you to ${team.name}`, "Open Teams to accept or decline. Nothing is shared until you accept.", "app/team.html");
    return { onTallyo: !!target };
  },
});

// Accept or decline an invite sent to you
export const respond = mutation({
  args: { token: v.string(), memberId: v.id("teamMembers"), accept: v.boolean() },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const m = await ctx.db.get(a.memberId);
    if (!m || m.status !== "invited" || (m.userId ? m.userId !== u._id : m.email !== normEmail(u.email))) throw new ConvexError("Invite not found.");
    const team = await ctx.db.get(m.teamId);
    if (!a.accept) { await ctx.db.delete(m._id); if (team && m.invitedBy) await notify(ctx, m.invitedBy, `${u.name} declined`, `They won't join ${team.name}.`, "app/team.html"); return; }
    await ctx.db.patch(m._id, { userId: u._id, status: "active", joinedAt: Date.now() });
    if (team) await notify(ctx, team.ownerId, `${u.name} joined ${team.name}`, "They can now see what you share with the team.", `app/team.html?t=${team._id}`);
  },
});

// Ask to join with a team code. The owner (or an admin) must approve.
export const requestJoin = mutation({
  args: { token: v.string(), code: v.string() },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const code = (a.code || "").trim().toUpperCase().replace(/^(?!TLY-)/, "TLY-");
    const team = await ctx.db.query("teams").withIndex("by_code", (q) => q.eq("code", code)).first();
    if (!team) throw new ConvexError("No team has that code. Check it and try again.");
    const list = await members(ctx, team._id), email = normEmail(u.email);
    const mine = list.find((m) => m.userId === u._id || m.email === email);
    if (mine?.status === "active") throw new ConvexError("You're already in this team.");
    if (mine?.status === "invited") { await ctx.db.patch(mine._id, { userId: u._id, status: "active", joinedAt: Date.now() }); return { joined: true, name: team.name }; }
    if (mine) return { joined: false, name: team.name };
    await ctx.db.insert("teamMembers", { teamId: team._id, userId: u._id, email, role: "member", status: "requested", createdAt: Date.now() });
    await notify(ctx, team.ownerId, `${u.name} wants to join ${team.name}`, "Open the team's People tab to approve or decline.", `app/team.html?t=${team._id}&tab=people`);
    return { joined: false, name: team.name };
  },
});

export const approve = mutation({
  args: { token: v.string(), memberId: v.id("teamMembers"), accept: v.boolean(), role: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const m = await ctx.db.get(a.memberId); if (!m || m.status !== "requested") throw new ConvexError("Request not found.");
    const { team } = await requireMember(ctx, m.teamId, u, ["owner", "admin"]);
    if (!a.accept) { await ctx.db.delete(m._id); return; }
    const owner: any = await ctx.db.get(team.ownerId);
    if ((await members(ctx, team._id)).filter((x) => x.status === "active").length >= lim(owner).members) throw new ConvexError("This team is full on your plan.");
    await ctx.db.patch(m._id, { status: "active", joinedAt: Date.now(), role: ROLES.includes(a.role || "") ? a.role! : m.role });
    await notify(ctx, m.userId, `You're in ${team.name}`, "Your request to join was approved.", `app/team.html?t=${team._id}`);
  },
});

export const setRole = mutation({
  args: { token: v.string(), memberId: v.id("teamMembers"), role: v.string() },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const m = await ctx.db.get(a.memberId); if (!m) throw new ConvexError("Not found.");
    await requireMember(ctx, m.teamId, u, ["owner", "admin"]);
    if (m.role === "owner") throw new ConvexError("The owner's role can't be changed.");
    if (!ROLES.includes(a.role)) throw new ConvexError("Pick admin, member or viewer.");
    await ctx.db.patch(m._id, { role: a.role });
  },
});

export const removeMember = mutation({
  args: { token: v.string(), memberId: v.id("teamMembers") },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const m = await ctx.db.get(a.memberId); if (!m) throw new ConvexError("Not found.");
    if (m.role === "owner") throw new ConvexError("The owner can't be removed. Delete the team instead.");
    if (m.userId !== u._id) await requireMember(ctx, m.teamId, u, ["owner", "admin"]); // anyone can leave; managers can remove
    await ctx.db.delete(m._id);
  },
});

// ---------- sharing ----------
export const share = mutation({
  args: { token: v.string(), teamId: v.id("teams"), kind: v.string(), title: v.string(), body: v.optional(v.string()), refId: v.optional(v.string()), data: v.optional(v.any()), permission: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token); const { team, m } = await requireMember(ctx, a.teamId, u);
    if (m.role === "viewer") throw new ConvexError("Viewers can look but can't share. Ask the team owner to make you a member.");
    if (!["sheet", "file", "chart", "info"].includes(a.kind)) throw new ConvexError("Unknown item.");
    if (a.kind === "sheet" || a.kind === "file") { // you can only share your own sheets and files
      const doc: any = a.refId ? await ctx.db.get(a.refId as any).catch(() => null) : null;
      if (!doc || doc.ownerId !== u._id) throw new ConvexError("You can only share your own " + (a.kind === "sheet" ? "spreadsheets." : "files."));
      if (a.kind === "file" && doc.isFolder) throw new ConvexError("Share a file, not a folder.");
    }
    if (a.data !== undefined && JSON.stringify(a.data).length > 20000) throw new ConvexError("That chart has too much data.");
    const title = clean(a.title, 140); if (!title) throw new ConvexError("Add a title.");
    const id = await ctx.db.insert("teamPosts", { teamId: team._id, authorId: u._id, kind: a.kind, title, body: clean(a.body, 4000), refId: a.refId, data: a.data,
      permission: a.permission === "edit" ? "edit" : "view", createdAt: Date.now() });
    for (const x of await members(ctx, team._id)) if (x.status === "active" && x.userId && x.userId !== u._id)
      await notify(ctx, x.userId, `${u.name} shared ${a.kind === "info" ? "an update" : "a " + (a.kind === "sheet" ? "spreadsheet" : a.kind)} in ${team.name}`, title, `app/team.html?t=${team._id}`);
    return id;
  },
});

// Edit an info note (author, managers, or anyone in the team when the note is shared with "edit")
export const editPost = mutation({
  args: { token: v.string(), postId: v.id("teamPosts"), title: v.optional(v.string()), body: v.optional(v.string()), permission: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const p = await ctx.db.get(a.postId); if (!p) throw new ConvexError("Not found.");
    const { m } = await requireMember(ctx, p.teamId, u);
    const manage = p.authorId === u._id || m.role === "owner" || m.role === "admin";
    if (!manage && !(p.permission === "edit" && m.role !== "viewer")) throw new ConvexError("You have view-only access to this.");
    const patch: any = { updatedAt: Date.now() };
    if (a.title !== undefined) patch.title = clean(a.title, 140) || p.title;
    if (a.body !== undefined) patch.body = clean(a.body, 4000);
    if (a.permission !== undefined && manage) patch.permission = a.permission === "edit" ? "edit" : "view";
    await ctx.db.patch(p._id, patch);
  },
});

export const unshare = mutation({
  args: { token: v.string(), postId: v.id("teamPosts") },
  handler: async (ctx, a) => {
    const u = await requireUser(ctx, a.token);
    const p = await ctx.db.get(a.postId); if (!p) return;
    const { m } = await requireMember(ctx, p.teamId, u);
    if (p.authorId !== u._id && m.role !== "owner" && m.role !== "admin") throw new ConvexError("Only the person who shared it, or the owner, can remove it.");
    await ctx.db.delete(p._id);
  },
});

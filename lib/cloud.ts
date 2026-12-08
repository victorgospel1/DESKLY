import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";

export const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL ?? "";
export const cloudEnabled = CONVEX_URL.startsWith("http");

let client: ConvexHttpClient | null = null;
const c = () => (client ??= new ConvexHttpClient(CONVEX_URL));

type Args = Record<string, unknown>;
const q = <A extends Args, R>(name: string) => makeFunctionReference<"query", A, R>(name);
const m = <A extends Args, R>(name: string) => makeFunctionReference<"mutation", A, R>(name);
const a = <A extends Args, R>(name: string) => makeFunctionReference<"action", A, R>(name);

export type Session = { token: string; email: string; name: string };
export type PushItem = { kind: string; rid: string; data: string; updatedAt: number; deleted: boolean };
export type PullItem = PushItem & { syncedAt: number };
export type TeamInfo = { id: string; name: string; code: string; members: number; mine: boolean };
export type TeamPost = { id: string; authorName: string; mine: boolean; text: string; fileName?: string; fileUrl?: string; createdAt: number };

const refs = {
  signUp: a<{ email: string; name: string; password: string }, Session>("auth:signUp"),
  signIn: a<{ email: string; password: string }, Session>("auth:signIn"),
  push: m<{ token: string; items: PushItem[] }, null>("records:push"),
  pull: q<{ token: string; since: number }, { items: PullItem[]; cursor: number; hasMore: boolean }>("records:pull"),
  teamsMine: q<{ token: string }, TeamInfo[]>("teams:mine"),
  teamCreate: m<{ token: string; name: string }, string>("teams:create"),
  teamJoin: m<{ token: string; code: string }, string>("teams:join"),
  teamLeave: m<{ token: string; teamId: string }, null>("teams:leave"),
  teamFeed: q<{ token: string; teamId: string }, TeamPost[]>("teams:feed"),
  teamPost: m<{ token: string; teamId: string; text: string; fileId?: string; fileName?: string }, null>("teams:post"),
  uploadUrl: m<{ token: string }, string>("teams:generateUploadUrl"),
};

export const cloud = {
  signUp: (email: string, name: string, password: string) => c().action(refs.signUp, { email, name, password }),
  signIn: (email: string, password: string) => c().action(refs.signIn, { email, password }),
  push: (token: string, items: PushItem[]) => c().mutation(refs.push, { token, items }),
  pull: (token: string, since: number) => c().query(refs.pull, { token, since }),
  teams: (token: string) => c().query(refs.teamsMine, { token }),
  createTeam: (token: string, name: string) => c().mutation(refs.teamCreate, { token, name }),
  joinTeam: (token: string, code: string) => c().mutation(refs.teamJoin, { token, code }),
  leaveTeam: (token: string, teamId: string) => c().mutation(refs.teamLeave, { token, teamId }),
  feed: (token: string, teamId: string) => c().query(refs.teamFeed, { token, teamId }),
  post: (token: string, teamId: string, text: string, fileId?: string, fileName?: string) =>
    c().mutation(refs.teamPost, { token, teamId, text, fileId, fileName }),
  async upload(token: string, file: File): Promise<string> {
    const url = await c().mutation(refs.uploadUrl, { token });
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": file.type || "application/octet-stream" }, body: file });
    if (!res.ok) throw new Error("Upload failed. Check your connection and try again.");
    const { storageId } = (await res.json()) as { storageId: string };
    return storageId;
  },
};

export const cleanError = (e: unknown) => {
  const msg = e instanceof Error ? e.message : String(e);
  const m2 = msg.match(/Uncaught (?:Error|ConvexError): (.*?)(?:\n|$)/);
  return (m2?.[1] ?? msg.split("\n")[0]).replace(/^\[.*?\]\s*/, "");
};

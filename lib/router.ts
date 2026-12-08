"use client";
import { useCallback, useEffect, useState } from "react";

export type Route = "home" | "ledger" | "clients" | "scan" | "tasks" | "teams" | "ai" | "tools" | "games" | "pro" | "profile" | "settings";
export const ROUTES: Route[] = ["home", "ledger", "clients", "scan", "tasks", "teams", "ai", "tools", "games", "pro", "profile", "settings"];

const parse = (): { route: Route; params: URLSearchParams } => {
  const h = (typeof location !== "undefined" ? location.hash : "").replace(/^#\/?/, "");
  const [path, qs] = h.split("?");
  const route = (ROUTES.includes(path as Route) ? path : "home") as Route;
  return { route, params: new URLSearchParams(qs ?? "") };
};

export function useRoute() {
  const [state, setState] = useState<{ route: Route; params: URLSearchParams }>({ route: "home", params: new URLSearchParams() });
  useEffect(() => {
    const on = () => setState(parse());
    on();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const go = useCallback((r: Route, qs?: string) => {
    location.hash = `/${r}${qs ? `?${qs}` : ""}`;
  }, []);
  return { ...state, go };
}

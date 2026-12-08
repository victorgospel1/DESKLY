"use client";
import { createContext, useContext } from "react";
import type { Route } from "./router";
import type { Entry } from "./types";

export type UI = {
  go: (r: Route, qs?: string) => void;
  openEntry: (opts?: { type?: "sale" | "expense"; entry?: Entry; party?: string }) => void;
  toast: (msg: string) => void;
};
export const UICtx = createContext<UI | null>(null);
export const useUI = () => {
  const v = useContext(UICtx);
  if (!v) throw new Error("useUI outside provider");
  return v;
};

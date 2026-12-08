/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as ads from "../ads.js";
import type * as ai from "../ai.js";
import type * as auditlog from "../auditlog.js";
import type * as auth from "../auth.js";
import type * as authInternal from "../authInternal.js";
import type * as backup from "../backup.js";
import type * as billing from "../billing.js";
import type * as billingInternal from "../billingInternal.js";
import type * as business from "../business.js";
import type * as contracts from "../contracts.js";
import type * as crons from "../crons.js";
import type * as customers from "../customers.js";
import type * as expenses from "../expenses.js";
import type * as files from "../files.js";
import type * as http from "../http.js";
import type * as invoicepay from "../invoicepay.js";
import type * as invoicepayInternal from "../invoicepayInternal.js";
import type * as ledger from "../ledger.js";
import type * as lib from "../lib.js";
import type * as links from "../links.js";
import type * as lock from "../lock.js";
import type * as meet from "../meet.js";
import type * as notifications from "../notifications.js";
import type * as orders from "../orders.js";
import type * as plans from "../plans.js";
import type * as prefs from "../prefs.js";
import type * as presence from "../presence.js";
import type * as products from "../products.js";
import type * as receipts from "../receipts.js";
import type * as records from "../records.js";
import type * as sheets from "../sheets.js";
import type * as site from "../site.js";
import type * as staff from "../staff.js";
import type * as support from "../support.js";
import type * as teams from "../teams.js";
import type * as trash from "../trash.js";
import type * as usage from "../usage.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  ads: typeof ads;
  ai: typeof ai;
  auditlog: typeof auditlog;
  auth: typeof auth;
  authInternal: typeof authInternal;
  backup: typeof backup;
  billing: typeof billing;
  billingInternal: typeof billingInternal;
  business: typeof business;
  contracts: typeof contracts;
  crons: typeof crons;
  customers: typeof customers;
  expenses: typeof expenses;
  files: typeof files;
  http: typeof http;
  invoicepay: typeof invoicepay;
  invoicepayInternal: typeof invoicepayInternal;
  ledger: typeof ledger;
  lib: typeof lib;
  links: typeof links;
  lock: typeof lock;
  meet: typeof meet;
  notifications: typeof notifications;
  orders: typeof orders;
  plans: typeof plans;
  prefs: typeof prefs;
  presence: typeof presence;
  products: typeof products;
  receipts: typeof receipts;
  records: typeof records;
  sheets: typeof sheets;
  site: typeof site;
  staff: typeof staff;
  support: typeof support;
  teams: typeof teams;
  trash: typeof trash;
  usage: typeof usage;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};

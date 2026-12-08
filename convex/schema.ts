import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const lineItem = v.object({
  productId: v.optional(v.id("products")),
  name: v.string(),
  qty: v.number(),
  price: v.number(),
});

export default defineSchema({
  users: defineTable({
    email: v.string(),
    name: v.string(),
    passwordHash: v.string(),
    role: v.union(v.literal("user"), v.literal("admin")),
    plan: v.union(v.literal("free"), v.literal("pro")),
    planExpiresAt: v.optional(v.number()),
    credits: v.number(),
    suspended: v.boolean(),
    createdAt: v.number(),
    // Lock mode (Ctrl+M): salted SHA-256 of the user's lock code
    lockHash: v.optional(v.string()),
    lockEnabled: v.optional(v.boolean()),
    locked: v.optional(v.boolean()),
    lockFails: v.optional(v.number()),
    lockWaitUntil: v.optional(v.number()),
  })
    .index("by_email", ["email"])
    .index("by_plan", ["plan"]),

  sessions: defineTable({
    userId: v.id("users"),
    token: v.string(),
    expiresAt: v.number(),
    device: v.optional(v.string()),
    createdAt: v.optional(v.number()),
    lastSeenAt: v.optional(v.number()),
  })
    .index("by_token", ["token"])
    .index("by_user", ["userId"]),

  resetTokens: defineTable({
    userId: v.id("users"),
    token: v.string(),
    expiresAt: v.number(),
    used: v.boolean(),
  }).index("by_token", ["token"]),

  loginAttempts: defineTable({
    email: v.string(),
    count: v.number(),
    windowStart: v.number(),
  }).index("by_email", ["email"]),

  businesses: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    logoId: v.optional(v.id("_storage")),
    address: v.optional(v.string()),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    bankName: v.optional(v.string()),
    accountName: v.optional(v.string()),
    accountNumber: v.optional(v.string()),
    footerNote: v.optional(v.string()),
    currency: v.string(),
    displayMode: v.optional(v.string()), // "text" | "logo"
    bannerColor: v.optional(v.string()),
    linksSlug: v.optional(v.string()),
    paystackSubaccount: v.optional(v.string()), // payouts for invoice payments go straight to the owner's bank
    payoutBankName: v.optional(v.string()),
    payoutAccountName: v.optional(v.string()),
    payoutAccountLast4: v.optional(v.string()),
    heroImageId: v.optional(v.id("_storage")), // custom dashboard picture
    heroChoice: v.optional(v.string()), // "custom" | "logo" | "none" | preset key
    profession: v.optional(v.string()), // main job, e.g. "tailor"
    sideJobs: v.optional(v.array(v.string())),
    extraMods: v.optional(v.array(v.string())), // sections switched on from "All sections"
    hiddenSections: v.optional(v.array(v.object({ k: v.string(), until: v.optional(v.number()) }))), // hidden for now
  })
    .index("by_owner", ["ownerId"])
    .index("by_links_slug", ["linksSlug"]),

  customers: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    address: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  products: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    price: v.number(),
    cost: v.optional(v.number()),
    unit: v.optional(v.string()),
    stock: v.optional(v.number()), // how many are on hand; only tracked when set
    lowAt: v.optional(v.number()), // warn when stock falls to this
    pic: v.optional(v.string()), // a chosen drawing, e.g. "gown" or "box:3"
    photoId: v.optional(v.id("_storage")), // or the owner's own photo
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  // Legacy tables below (documents, counters, expenses, goals, contracts, linkPages, posts) are kept so existing data stays valid.
  // Invoices, receipts and quotations share one table
  documents: defineTable({
    ownerId: v.id("users"),
    kind: v.union(v.literal("invoice"), v.literal("receipt"), v.literal("quotation")),
    number: v.string(),
    customerId: v.optional(v.id("customers")),
    customerName: v.string(),
    items: v.array(lineItem),
    discount: v.number(),
    taxRate: v.number(),
    subtotal: v.number(),
    total: v.number(),
    amountPaid: v.number(),
    status: v.string(), // draft | unpaid | partial | paid | overdue | sent | accepted | declined
    paymentMethod: v.optional(v.string()),
    issueDate: v.number(),
    dueDate: v.optional(v.number()),
    notes: v.optional(v.string()),
    convertedFrom: v.optional(v.id("documents")),
    createdAt: v.number(),
  })
    .index("by_owner", ["ownerId"])
    .index("by_owner_kind", ["ownerId", "kind"])
    .index("by_status", ["status"]),

  counters: defineTable({
    ownerId: v.id("users"),
    kind: v.string(),
    next: v.number(),
  }).index("by_owner_kind", ["ownerId", "kind"]),

  expenses: defineTable({
    ownerId: v.id("users"),
    category: v.string(),
    amount: v.number(),
    date: v.number(),
    note: v.optional(v.string()),
    paymentMethod: v.optional(v.string()),
  }).index("by_owner_date", ["ownerId", "date"]),

  goals: defineTable({
    ownerId: v.id("users"),
    month: v.string(), // "2026-10"
    salesTarget: v.optional(v.number()),
    profitTarget: v.optional(v.number()),
  }).index("by_owner_month", ["ownerId", "month"]),

  contracts: defineTable({
    ownerId: v.id("users"),
    kind: v.union(v.literal("proposal"), v.literal("contract")),
    title: v.string(),
    clientName: v.string(),
    clientEmail: v.optional(v.string()),
    body: v.string(),
    status: v.string(), // draft | sent | signed
    signKey: v.string(),
    signature: v.optional(v.string()),
    signedName: v.optional(v.string()),
    signedAt: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  linkPages: defineTable({
    ownerId: v.id("users"),
    slug: v.string(),
    title: v.string(),
    bio: v.optional(v.string()),
    whatsapp: v.optional(v.string()),
    theme: v.string(),
    links: v.array(v.object({ label: v.string(), url: v.string(), clicks: v.number() })),
    views: v.number(),
  })
    .index("by_owner", ["ownerId"])
    .index("by_slug", ["slug"]),

  usage: defineTable({
    userId: v.id("users"),
    day: v.string(),
    tool: v.string(),
    count: v.number(),
  }).index("by_user_day_tool", ["userId", "day", "tool"]),

  payments: defineTable({
    userId: v.id("users"),
    reference: v.string(),
    amount: v.number(), // kobo
    purpose: v.string(),
    status: v.string(), // pending | success | failed | awaiting (transfer started) | review (user says paid) | rejected
    createdAt: v.number(),
    method: v.optional(v.string()), // paystack | transfer
    channel: v.optional(v.string()), // card | bank_transfer | ussd | bank ... (from Paystack)
    paidAt: v.optional(v.number()),
    sender: v.optional(v.string()), // name on the account the transfer came from
    proofId: v.optional(v.id("_storage")),
    note: v.optional(v.string()),
    reviewedAt: v.optional(v.number()),
    reviewedBy: v.optional(v.id("users")),
  })
    .index("by_reference", ["reference"])
    .index("by_user", ["userId"])
    .index("by_status", ["status"]),

  notifications: defineTable({
    userId: v.id("users"),
    title: v.string(),
    body: v.string(),
    link: v.optional(v.string()),
    read: v.boolean(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  support: defineTable({
    userId: v.optional(v.id("users")),
    name: v.string(),
    email: v.string(),
    message: v.string(),
    status: v.string(), // open | closed
    reply: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_status", ["status"]),

  posts: defineTable({
    title: v.string(),
    slug: v.string(),
    excerpt: v.string(),
    body: v.string(),
    published: v.boolean(),
    createdAt: v.number(),
  }).index("by_slug", ["slug"]),

  sheets: defineTable({
    ownerId: v.id("users"),
    title: v.string(),
    data: v.string(), // JSON: { cells: { A1: { v, s } }, rows, cols, widths }
    rows: v.number(),
    cols: v.number(),
    updatedAt: v.number(),
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  // ---------- Tallyo: market ledger ----------
  entries: defineTable({
    ownerId: v.id("users"),
    type: v.union(v.literal("sale"), v.literal("expense")),
    amount: v.number(), // full value
    paid: v.number(), // amount actually paid so far (= amount unless on credit)
    item: v.string(),
    qty: v.optional(v.number()),
    category: v.optional(v.string()),
    method: v.optional(v.string()),
    party: v.optional(v.string()), // customer (sale) or supplier (expense)
    partyId: v.optional(v.id("customers")),
    note: v.optional(v.string()),
    date: v.number(),
    receiptId: v.optional(v.id("receipts")),
    orderId: v.optional(v.id("orders")),
    batchId: v.optional(v.string()), // lines of one multi-item sale share this
    staffId: v.optional(v.id("staff")), // recorded by a staff member at the shop counter
    disputed: v.optional(v.boolean()),
    disputeNote: v.optional(v.string()),
    byName: v.optional(v.string()),
    productId: v.optional(v.id("products")),
    unitPrice: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_owner_date", ["ownerId", "date"]),

  orders: defineTable({
    ownerId: v.id("users"),
    customerName: v.string(),
    customerId: v.optional(v.id("customers")),
    phone: v.optional(v.string()),
    items: v.array(v.object({ name: v.string(), qty: v.number(), price: v.number() })),
    total: v.number(),
    deposit: v.number(),
    dueDate: v.optional(v.number()),
    status: v.string(), // pending | ready | delivered | cancelled
    note: v.optional(v.string()),
    entryId: v.optional(v.id("entries")),
    createdAt: v.number(),
  })
    .index("by_owner", ["ownerId"])
    .index("by_status", ["status"]),

  receipts: defineTable({
    ownerId: v.id("users"),
    storageId: v.id("_storage"),
    kind: v.string(), // expense | sale
    vendor: v.optional(v.string()),
    amount: v.optional(v.number()),
    category: v.optional(v.string()),
    date: v.number(),
    note: v.optional(v.string()),
    entryId: v.optional(v.id("entries")),
    text: v.optional(v.string()), // everything printed on the receipt, read by AI
    details: v.optional(v.any()), // { address, phone, time, receiptNo, items[], subtotal, tax, discount, payment }
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  links: defineTable({
    ownerId: v.id("users"),
    title: v.string(),
    url: v.string(),
    category: v.optional(v.string()),
    public: v.boolean(),
    clicks: v.number(),
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  ads: defineTable({
    title: v.string(),
    body: v.string(),
    ctaLabel: v.optional(v.string()),
    ctaUrl: v.optional(v.string()),
    imageId: v.optional(v.id("_storage")),
    videoId: v.optional(v.id("_storage")), // uploaded video file
    videoUrl: v.optional(v.string()), // or an mp4 / YouTube link
    placement: v.optional(v.string()), // "both" (default) | "site" | "app"
    audience: v.optional(v.string()), // "all" (default) | "visitors" | "free"
    startAt: v.optional(v.number()), // only show from this time
    endAt: v.optional(v.number()), // stop showing after this time
    maxShows: v.optional(v.number()), // per person, default 2
    gapHours: v.optional(v.number()), // hours between repeats, default 1
    active: v.boolean(),
    createdAt: v.number(),
  }),

  adViews: defineTable({
    userId: v.id("users"),
    adId: v.id("ads"),
    count: v.number(),
    lastShownAt: v.number(),
  }).index("by_user_ad", ["userId", "adId"]),

  // Generic records that power every job-specific section (appointments, invoices, projects, menu…)
  records: defineTable({
    ownerId: v.id("users"),
    module: v.string(),
    title: v.string(),
    status: v.optional(v.string()),
    amount: v.optional(v.number()),
    date: v.optional(v.number()),
    party: v.optional(v.string()),
    partyId: v.optional(v.id("customers")),
    data: v.any(),
    imageIds: v.optional(v.array(v.id("_storage"))),
    isPublic: v.optional(v.boolean()),
    entryIds: v.optional(v.array(v.id("entries"))),
    payToken: v.optional(v.string()), // secret part of an invoice's public payment link
    disputed: v.optional(v.boolean()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_pay_token", ["payToken"])
    .index("by_owner_module", ["ownerId", "module"])
    .index("by_owner", ["ownerId"]),

  // Drive: files and folders (optionally attached to a project or other record)
  files: defineTable({
    ownerId: v.id("users"),
    recordId: v.optional(v.id("records")),
    parentId: v.optional(v.id("files")),
    name: v.string(),
    isFolder: v.boolean(),
    storageId: v.optional(v.id("_storage")),
    size: v.number(),
    type: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_owner_scope", ["ownerId", "recordId", "parentId"])
    .index("by_owner", ["ownerId"]),

  settings: defineTable({
    key: v.string(),
    value: v.any(),
  }).index("by_key", ["key"]),

  // Who is on the site right now (one row per browser), updated by a heartbeat
  presence: defineTable({
    vid: v.string(),
    userId: v.optional(v.id("users")),
    page: v.string(),
    title: v.optional(v.string()),
    device: v.optional(v.string()),
    firstSeen: v.number(),
    lastSeen: v.number(),
    views: v.number(),
  }).index("by_vid", ["vid"]).index("by_lastSeen", ["lastSeen"]),

  // What people do: page views and actions (no private content, just what kind of thing happened)
  activity: defineTable({
    vid: v.string(),
    userId: v.optional(v.id("users")),
    kind: v.string(), // view | action
    label: v.string(),
    page: v.optional(v.string()),
    at: v.number(),
  }).index("by_at", ["at"]).index("by_user", ["userId", "at"]).index("by_vid", ["vid", "at"]),

  // Shop staff: record sales into the owner's ledger without seeing the owner's numbers
  staff: defineTable({
    ownerId: v.id("users"),
    email: v.string(),
    name: v.string(),
    userId: v.optional(v.id("users")),
    status: v.string(), // invited | active
    canExpense: v.boolean(),
    canCredit: v.boolean(),
    createdAt: v.number(),
    joinedAt: v.optional(v.number()),
  }).index("by_owner", ["ownerId"]).index("by_email", ["email"]).index("by_user", ["userId"]),

  // Customers paying an invoice online through its payment link
  invoicePayments: defineTable({
    ownerId: v.id("users"),
    recordId: v.id("records"),
    reference: v.string(),
    amount: v.number(), // naira
    email: v.optional(v.string()),
    status: v.string(), // pending | paid | failed
    channel: v.optional(v.string()),
    createdAt: v.number(),
    paidAt: v.optional(v.number()),
  }).index("by_reference", ["reference"]).index("by_record", ["recordId"]),

  // Recycle bin: deleted items wait here for 30 days and can be restored
  trash: defineTable({
    ownerId: v.id("users"),
    kind: v.string(), // entry | record | customer | product | receipt | order
    oldId: v.string(),
    label: v.string(),
    amount: v.optional(v.number()),
    module: v.optional(v.string()),
    data: v.string(), // the deleted document as JSON
    deletedAt: v.number(),
    deletedBy: v.optional(v.id("users")),
    deletedByName: v.optional(v.string()),
  }).index("by_owner", ["ownerId", "deletedAt"]).index("by_deletedAt", ["deletedAt"]),

  // Activity history the user can read but nobody can edit or delete
  auditLog: defineTable({
    ownerId: v.id("users"),
    actorId: v.optional(v.id("users")),
    actorName: v.optional(v.string()),
    action: v.string(), // add | edit | delete | restore | payment | purge | login
    kind: v.string(),
    label: v.string(),
    amount: v.optional(v.number()),
    at: v.number(),
  }).index("by_owner", ["ownerId", "at"]),

  // Every time an ad is seen, clicked, skipped or watched to the end
  adEvents: defineTable({
    adId: v.id("ads"),
    kind: v.string(), // view | click | skip | complete
    vid: v.string(),
    userId: v.optional(v.id("users")),
    where: v.optional(v.string()), // site | app
    at: v.number(),
  }).index("by_ad", ["adId", "at"]).index("by_vid", ["vid", "at"]),

  // ---------- Teams: groups you invite people to, and the things you share with them ----------
  teams: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    color: v.string(),
    code: v.string(), // join code people can request with, e.g. TLY-4KQ9
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"]).index("by_code", ["code"]),
  teamMembers: defineTable({
    teamId: v.id("teams"),
    userId: v.optional(v.id("users")),
    email: v.string(),
    role: v.string(), // owner | admin | member | viewer
    status: v.string(), // invited (waiting for them) | requested (waiting for owner) | active
    invitedBy: v.optional(v.id("users")),
    createdAt: v.number(),
    joinedAt: v.optional(v.number()),
  }).index("by_team", ["teamId"]).index("by_user", ["userId"]).index("by_email", ["email"]),
  teamPosts: defineTable({
    teamId: v.id("teams"),
    authorId: v.id("users"),
    kind: v.string(), // sheet | file | chart | info
    title: v.string(),
    body: v.optional(v.string()),
    refId: v.optional(v.string()), // sheet id or file id
    data: v.optional(v.any()), // chart: { type, labels, sets }
    permission: v.string(), // view | edit
    createdAt: v.number(),
    updatedAt: v.optional(v.number()),
  }).index("by_team", ["teamId"]).index("by_ref", ["refId"]),

  // ---------- Meet: video rooms over WebRTC, joined with a room code ----------
  meetRooms: defineTable({
    code: v.string(), // abc-defg-hij
    hostId: v.optional(v.id("users")),
    title: v.string(),
    teamId: v.optional(v.id("teams")),
    allowGuests: v.boolean(),
    locked: v.optional(v.boolean()),
    createdAt: v.number(),
    endedAt: v.optional(v.number()),
  }).index("by_code", ["code"]).index("by_host", ["hostId"]).index("by_team", ["teamId"]),
  meetPeers: defineTable({
    roomId: v.id("meetRooms"),
    secret: v.string(),
    userId: v.optional(v.id("users")),
    name: v.string(),
    mic: v.boolean(),
    cam: v.boolean(),
    screen: v.optional(v.boolean()),
    hand: v.optional(v.boolean()),
    joinedAt: v.number(),
    lastSeen: v.number(),
    left: v.optional(v.boolean()),
  }).index("by_room", ["roomId"]),
  meetSignals: defineTable({
    roomId: v.id("meetRooms"),
    from: v.id("meetPeers"),
    to: v.id("meetPeers"),
    kind: v.string(), // offer | answer | ice
    payload: v.string(),
    createdAt: v.number(),
  }).index("by_to", ["to"]).index("by_room", ["roomId"]),
  meetPhotos: defineTable({
    roomId: v.id("meetRooms"), peerId: v.id("meetPeers"), photo: v.string(), createdAt: v.number(),
  }).index("by_room", ["roomId"]).index("by_peer", ["peerId"]),
  meetChat: defineTable({
    roomId: v.id("meetRooms"),
    peerId: v.id("meetPeers"),
    name: v.string(),
    text: v.string(),
    createdAt: v.number(),
  }).index("by_room", ["roomId"]),
});

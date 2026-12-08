/* Deckly job sections. Every job-specific section is defined here as configuration and rendered by one engine.
   Requires core.js (BZ) and slat.js (Deckly). */
window.Mods = (function () {
  const { api, esc, money, moneyShort, date, dateInput, fromDateInput, toast, modal, busy } = BZ;
  const DAY = 864e5;
  const startOfDay = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const sum = (a, f) => a.reduce((s, x) => s + (Number(f(x)) || 0), 0);
  const lines = (r, k = "items") => (r.data?.[k] || []);
  const lineTotal = (r, k = "items") => sum(lines(r, k), (l) => (Number(l.qty) || 1) * (Number(l.price) || 0));
  const tm = (t) => new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const hrs = (mins) => (mins / 60).toFixed(mins % 60 ? 1 : 0) + "h";

  // ---------------- Jobs ----------------
  const CATS = [["trade", "Trade & food"], ["services", "Services & repairs"], ["creative", "Creative & tech"], ["pro", "Professional"], ["community", "Community & education"]];
  const PROFESSIONS = [
    { k: "trader", cat: "trade", label: "Trader / shop owner", icon: "fa-store", people: "Customers", mods: ["orders", "inventory", "invoices", "suppliers", "purchases"] },
    { k: "food", cat: "trade", label: "Food vendor / caterer", icon: "fa-utensils", people: "Customers", mods: ["orders", "menu", "inventory", "suppliers", "staff"] },
    { k: "baker", cat: "trade", label: "Baker / cakes / small chops", icon: "fa-cake-candles", people: "Customers", mods: ["orders", "menu", "inventory", "suppliers"] },
    { k: "pos", cat: "trade", label: "POS agent / mobile money", icon: "fa-credit-card", people: "Customers", mods: ["pos"] },
    { k: "cardealer", cat: "trade", label: "Car dealer / auto parts", icon: "fa-car", people: "Customers", mods: ["inventory", "listings", "invoices", "leads"] },
    { k: "farmer", cat: "trade", label: "Farmer / agribusiness", icon: "fa-seedling", people: "Buyers", mods: ["farm", "inventory"] },
    { k: "tailor", cat: "services", label: "Tailor / fashion designer", icon: "fa-shirt", people: "Clients", mods: ["orders", "measurements", "appointments", "portfolio", "invoices"] },
    { k: "salon", cat: "services", label: "Salon / barber / spa", icon: "fa-scissors", people: "Clients", mods: ["appointments", "inventory", "portfolio", "staff"] },
    { k: "makeup", cat: "services", label: "Makeup artist / nail tech", icon: "fa-wand-magic-sparkles", people: "Clients", mods: ["appointments", "portfolio"] },
    { k: "artisan", cat: "services", label: "Artisan (carpenter, mechanic, electrician…)", icon: "fa-screwdriver-wrench", people: "Clients", mods: ["jobs", "quotes", "invoices", "portfolio"] },
    { k: "repair", cat: "services", label: "Phone / laptop / electronics repair", icon: "fa-mobile-screen-button", people: "Customers", mods: ["repairs", "inventory"] },
    { k: "cleaner", cat: "services", label: "Cleaning / home services", icon: "fa-broom", people: "Clients", mods: ["jobs", "appointments"] },
    { k: "laundry", cat: "services", label: "Laundry / dry cleaning", icon: "fa-soap", people: "Customers", mods: ["orders", "inventory"] },
    { k: "transport", cat: "services", label: "Driver / transport / logistics", icon: "fa-truck", people: "Clients", mods: ["trips"] },
    { k: "shortlet", cat: "services", label: "Shortlet / hotel / guest house", icon: "fa-bed", people: "Guests", mods: ["bookings", "inventory"] },
    { k: "events", cat: "services", label: "Event planner / decorator", icon: "fa-champagne-glasses", people: "Clients", mods: ["events", "quotes", "invoices"] },
    { k: "programmer", cat: "creative", label: "Programmer / developer", icon: "fa-code", people: "Clients", mods: ["projects", "snippets", "invoices", "quotes"], extras: ["devtools", "files"] },
    { k: "freelancer", cat: "creative", label: "Freelancer / designer", icon: "fa-pen-ruler", people: "Clients", mods: ["projects", "invoices", "quotes", "portfolio", "leads"], extras: ["files"] },
    { k: "writer", cat: "creative", label: "Writer / translator / virtual assistant", icon: "fa-feather", people: "Clients", mods: ["projects", "invoices"], extras: ["files"] },
    { k: "photographer", cat: "creative", label: "Photographer / videographer", icon: "fa-camera", people: "Clients", mods: ["appointments", "portfolio", "quotes", "invoices"], extras: ["files"] },
    { k: "printing", cat: "creative", label: "Printing / branding / signage", icon: "fa-print", people: "Clients", mods: ["jobs", "quotes", "invoices", "portfolio", "suppliers"] },
    { k: "music", cat: "creative", label: "Musician / DJ / MC / entertainer", icon: "fa-music", people: "Clients", mods: ["gigs", "invoices", "portfolio"] },
    { k: "creator", cat: "creative", label: "Content creator / influencer", icon: "fa-video", people: "Brands", mods: ["content", "invoices"] },
    { k: "lawyer", cat: "pro", label: "Lawyer / legal practitioner", icon: "fa-scale-balanced", people: "Clients", mods: ["cases", "appointments", "invoices"], extras: ["files"] },
    { k: "doctor", cat: "pro", label: "Doctor / nurse / therapist", icon: "fa-user-doctor", people: "Patients", mods: ["appointments", "invoices"] },
    { k: "health", cat: "pro", label: "Pharmacy / clinic / lab", icon: "fa-kit-medical", people: "Patients", mods: ["inventory", "appointments"] },
    { k: "realestate", cat: "pro", label: "Real estate agent", icon: "fa-house-chimney", people: "Clients", mods: ["listings", "appointments", "leads"] },
    { k: "fitness", cat: "pro", label: "Fitness trainer / gym", icon: "fa-dumbbell", people: "Members", mods: ["members", "appointments"] },
    { k: "tutor", cat: "community", label: "Teacher / tutor / coach", icon: "fa-chalkboard-user", people: "Parents & students", mods: ["students", "appointments"] },
    { k: "school", cat: "community", label: "School owner / creche", icon: "fa-school", people: "Parents", mods: ["students", "events", "inventory"] },
    { k: "church", cat: "community", label: "Church / mosque / NGO / association", icon: "fa-people-group", people: "Members", mods: ["members", "events"] },
    { k: "other", cat: "community", label: "Something else", icon: "fa-briefcase", people: "Customers", mods: ["orders", "invoices", "appointments", "leads", "suppliers"] },
  ];


  // ---------------- Sections ----------------
  const ST = (k, label, tone = "") => ({ k, label, tone });
  const DAYMS = 864e5;
  const assetValue = (r) => { const price = r.amount || 0, life = Number(r.data?.life) || 0, b = r.data?.bought; if (!life || !b) return price; const yrs = (Date.now() - b) / (365 * DAYMS); return Math.max(0, Math.round(price * (1 - yrs / life))); };
  const loanLeft = (r) => Math.max(0, Math.round((r.amount || 0) * (1 + (Number(r.data?.rate) || 0) / 100) - (Number(r.data?.paid) || 0)));
  const M = {
    orders: { label: "Orders", icon: "fa-bag-shopping", page: "orders.html", desc: "Customer orders with deposits and due dates." },

    appointments: {
      label: "Appointments", singular: "appointment", icon: "fa-calendar-check", desc: "Bookings, sessions and visits. Mark one done and the payment goes to your ledger.",
      views: ["calendar", "list", "board"], title: "Service / reason", party: "Client", amount: "Price (₦)", date: { label: "Date & time", time: true },
      statuses: [ST("booked", "Booked", "yellow"), ST("done", "Done", "blue"), ST("noshow", "No-show", "red"), ST("cancelled", "Cancelled", "red")],
      fields: [{ k: "duration", label: "Length (minutes)", type: "number", ph: "60" }, { k: "phone", label: "Phone", type: "tel" }, { k: "notes", label: "Notes", type: "textarea" }],
      meta: (r) => [r.date && date(r.date) + " · " + tm(r.date), r.data?.duration && r.data.duration + " min"],
      actions: ["done", "whatsapp"],
      widget: (rows) => { const t0 = startOfDay(), up = rows.filter((r) => r.status === "booked" && r.date >= t0).sort((a, b) => a.date - b.date);
        return { stat: up.filter((r) => r.date < t0 + DAY).length, statLabel: "today", list: up.slice(0, 4).map((r) => ({ t: r.title + (r.party ? " · " + r.party : ""), s: (r.date < t0 + DAY ? "Today " : date(r.date) + " ") + tm(r.date), v: r.amount ? moneyShort(r.amount) : "" })) }; },
      agenda: (r) => r.status === "booked" && r.date ? { at: r.date, text: `${r.title}${r.party ? " with " + r.party : ""}` } : null,
    },

    invoices: {
      label: "Invoices", singular: "invoice", icon: "fa-file-invoice", desc: "Professional invoices you can download as PDF and send on WhatsApp.",
      views: ["list", "board"], title: "Invoice title", party: "Bill to", date: { label: "Invoice date" },
      statuses: [ST("draft", "Draft"), ST("sent", "Sent", "yellow"), ST("paid", "Paid", "blue"), ST("overdue", "Overdue", "red")], def: "sent",
      fields: [{ k: "items", label: "Items", type: "lines" }, { k: "taxRate", label: "VAT (%)", type: "number", ph: "0" }, { k: "discount", label: "Discount (₦)", type: "money" },
        { k: "due", label: "Due date", type: "date" }, { k: "notes", label: "Notes / payment terms", type: "textarea" }],
      calc: (d) => { const sub = sum(d.items || [], (l) => (Number(l.qty) || 1) * (Number(l.price) || 0)), after = Math.max(0, sub - (Number(d.discount) || 0)); return after * (1 + (Number(d.taxRate) || 0) / 100); },
      autoNumber: "INV",
      meta: (r) => [r.data?.number, r.data?.due && "Due " + date(r.data.due)],
      overdue: (r) => r.status !== "paid" && r.data?.due && r.data.due < startOfDay(),
      actions: ["paylink", "pdf", "paid", "whatsapp"],
      widget: (rows) => { const open = rows.filter((r) => r.status !== "paid" && r.status !== "draft"); return { stat: moneyShort(sum(open, (r) => r.amount)), statLabel: "unpaid", list: open.slice(0, 4).map((r) => ({ t: r.party || r.title, s: r.data?.due ? "Due " + date(r.data.due) : r.data?.number || "", v: moneyShort(r.amount), red: Mods.M.invoices.overdue(r) })) }; },
      agenda: (r) => r.status !== "paid" && r.data?.due ? { at: r.data.due, text: `Invoice ${r.data?.number || ""} due from ${r.party || "client"}`, red: r.data.due < startOfDay() } : null,
    },

    quotes: {
      label: "Quotes", singular: "quote", icon: "fa-file-lines", desc: "Send prices before the job. Turn an accepted quote into an invoice in one tap.",
      views: ["list", "board"], title: "Quote title", party: "For", date: { label: "Date" },
      statuses: [ST("draft", "Draft"), ST("sent", "Sent", "yellow"), ST("accepted", "Accepted", "blue"), ST("declined", "Declined", "red")], def: "sent",
      fields: [{ k: "items", label: "Items", type: "lines" }, { k: "taxRate", label: "VAT (%)", type: "number", ph: "0" }, { k: "valid", label: "Valid until", type: "date" }, { k: "notes", label: "Notes", type: "textarea" }],
      calc: (d) => sum(d.items || [], (l) => (Number(l.qty) || 1) * (Number(l.price) || 0)) * (1 + (Number(d.taxRate) || 0) / 100),
      autoNumber: "QUO", meta: (r) => [r.data?.number, r.data?.valid && "Valid to " + date(r.data.valid)], actions: ["pdf", "convert", "whatsapp"],
      widget: (rows) => { const open = rows.filter((r) => r.status === "sent"); return { stat: open.length, statLabel: "awaiting reply", list: open.slice(0, 4).map((r) => ({ t: r.party || r.title, s: r.data?.number || "", v: moneyShort(r.amount) })) }; },
    },

    measurements: {
      label: "Measurements", singular: "measurement", icon: "fa-ruler", desc: "Every client's measurements, saved once and ready for the next order.",
      views: ["list"], title: "Outfit / label", party: "Client", date: { label: "Taken on" }, people: true,
      fields: [{ k: "unit", label: "Unit", type: "select", options: ["inches", "cm"], def: "inches" }, { k: "m", label: "Measurements", type: "measure" }, { k: "notes", label: "Style notes", type: "textarea" }],
      meta: (r) => [Object.keys(r.data?.m || {}).filter((k) => r.data.m[k]).length + " measurements", r.data?.unit],
      actions: ["share", "order"],
      widget: (rows) => ({ stat: new Set(rows.map((r) => (r.party || "").toLowerCase())).size, statLabel: "clients measured", list: rows.slice(0, 4).map((r) => ({ t: r.party || "—", s: r.title, v: date(r.date || r.createdAt) })) }),
    },

    projects: {
      label: "Projects", singular: "project", icon: "fa-diagram-project", desc: "Track projects, log hours with a timer, and bill from your time.",
      views: ["board", "list"], title: "Project name", party: "Client", amount: "Fixed price (₦, optional)", date: { label: "Deadline" },
      statuses: [ST("planned", "Planned"), ST("active", "In progress", "yellow"), ST("review", "In review", "ink"), ST("done", "Done", "blue")], def: "active",
      fields: [{ k: "rate", label: "Hourly rate (₦)", type: "money" }, { k: "notes", label: "Scope / notes", type: "textarea" }],
      meta: (r) => { const mins = sum(r.data?.time || [], (t) => t.mins); return [mins ? hrs(mins) + " logged" : "No time yet", r.date && "Due " + date(r.date), r.data?.timerStart && "⏱ running"]; },
      actions: ["timer", "files", "logtime", "bill"],
      widget: (rows) => { const wk = startOfDay() - ((new Date().getDay() + 6) % 7) * DAY, mins = sum(rows, (r) => sum((r.data?.time || []).filter((t) => t.at >= wk), (t) => t.mins));
        return { stat: hrs(mins), statLabel: "this week", list: rows.filter((r) => r.status !== "done").slice(0, 4).map((r) => ({ t: r.title, s: r.party || "", v: r.data?.timerStart ? "⏱" : hrs(sum(r.data?.time || [], (t) => t.mins)) })) }; },
      agenda: (r) => r.status !== "done" && r.date ? { at: r.date, text: `Deadline: ${r.title}`, red: r.date < startOfDay() } : null,
    },

    inventory: {
      label: "Inventory", singular: "item", icon: "fa-boxes-stacked", desc: "Stock levels, low-stock alerts and what your stock is worth.",
      views: ["list"], title: "Item name", amount: "Selling price (₦)",
      fields: [{ k: "qty", label: "In stock", type: "number" }, { k: "reorder", label: "Alert me below", type: "number", ph: "5" }, { k: "cost", label: "Cost price (₦)", type: "money" }, { k: "unit", label: "Unit", type: "text", ph: "piece, carton, bag" }, { k: "sku", label: "Code / SKU", type: "text" }],
      meta: (r) => [`${r.data?.qty ?? 0} ${r.data?.unit || "in stock"}`, r.data?.cost && "Cost " + money(r.data.cost)],
      low: (r) => (Number(r.data?.qty) || 0) <= (Number(r.data?.reorder) || 0),
      actions: ["stock", "sell"],
      widget: (rows) => { const low = rows.filter((r) => Mods.M.inventory.low(r)); return { stat: low.length, statLabel: "running low", list: (low.length ? low : rows).slice(0, 4).map((r) => ({ t: r.title, s: `${r.data?.qty ?? 0} left`, v: moneyShort((Number(r.data?.qty) || 0) * (Number(r.data?.cost) || r.amount || 0)), red: Mods.M.inventory.low(r) })) }; },
    },

    menu: {
      label: "Menu", singular: "dish", icon: "fa-bowl-food", desc: "Your dishes and prices, with a menu link customers can open on their phones.",
      views: ["list"], title: "Dish", amount: "Price (₦)", images: 1, public: { page: "menu.html", label: "Open public menu" },
      fields: [{ k: "category", label: "Category", type: "text", ph: "Rice, Soups, Drinks…" }, { k: "description", label: "Description", type: "textarea" }, { k: "available", label: "Available today", type: "toggle", def: true }, { k: "special", label: "Today's special", type: "toggle" }],
      meta: (r) => [r.data?.category, r.data?.available === false ? "Sold out" : "", r.data?.special ? "⭐ Special" : ""],
      actions: ["available", "special"],
      widget: (rows) => ({ stat: rows.filter((r) => r.data?.available !== false).length, statLabel: "dishes available", list: rows.filter((r) => r.data?.special).slice(0, 4).map((r) => ({ t: r.title, s: "Today's special", v: moneyShort(r.amount) })) }),
    },

    portfolio: {
      label: "Portfolio", singular: "piece", icon: "fa-images", desc: "Photos of your best work, on a page you can share with new clients.",
      views: ["list"], title: "Title", images: 8, public: { page: "work.html", label: "Open public portfolio" },
      fields: [{ k: "category", label: "Category", type: "text" }, { k: "description", label: "Description", type: "textarea" }, { k: "public", label: "Show on my public page", type: "toggle", def: true }],
      meta: (r) => [r.data?.category, (r.imageUrls?.length || r.images || 0) + " photos"],
      actions: ["share"],
      widget: (rows) => ({ stat: rows.length, statLabel: "pieces", list: rows.slice(0, 4).map((r) => ({ t: r.title, s: r.data?.category || "", v: "" })) }),
    },

    students: {
      label: "Students", singular: "student", icon: "fa-user-graduate", desc: "Your students, attendance and school fees.",
      views: ["list"], title: "Student name", party: "Parent / guardian", amount: "Fee per term (₦)",
      fields: [{ k: "class", label: "Class / subject", type: "text" }, { k: "phone", label: "Parent's phone", type: "tel" }, { k: "paid", label: "Paid so far (₦)", type: "money" }],
      meta: (r) => { const owe = (r.amount || 0) - (Number(r.data?.paid) || 0), att = (r.data?.att || []).length; return [r.data?.class, `${att} day${att === 1 ? "" : "s"} present`, owe > 0 ? "Owes " + money(owe) : "Fees paid"]; },
      actions: ["present", "fee", "whatsapp"],
      widget: (rows) => { const t0 = startOfDay(), here = rows.filter((r) => (r.data?.att || []).includes(t0)).length, owing = rows.filter((r) => (r.amount || 0) > (Number(r.data?.paid) || 0));
        return { stat: `${here}/${rows.length}`, statLabel: "present today", list: owing.slice(0, 4).map((r) => ({ t: r.title, s: "Fees owing", v: moneyShort((r.amount || 0) - (Number(r.data?.paid) || 0)), red: true })) }; },
    },

    trips: {
      label: "Trips", singular: "trip", icon: "fa-route", desc: "Every trip or delivery with earnings and fuel, and what you keep.",
      views: ["list"], title: "Route / delivery", party: "Client (optional)", amount: "Earned (₦)", date: { label: "Date", time: true },
      fields: [{ k: "vehicle", label: "Vehicle", type: "text", ph: "Bus, keke, bike…" }, { k: "fuel", label: "Fuel / costs (₦)", type: "money" }, { k: "km", label: "Distance (km)", type: "number" }],
      meta: (r) => [r.data?.vehicle, r.data?.fuel && "Fuel " + money(r.data.fuel), "Kept " + money((r.amount || 0) - (Number(r.data?.fuel) || 0))],
      actions: ["tripledger"],
      widget: (rows) => { const wk = startOfDay() - ((new Date().getDay() + 6) % 7) * DAY, w = rows.filter((r) => (r.date || r.createdAt) >= wk);
        return { stat: moneyShort(sum(w, (r) => (r.amount || 0) - (Number(r.data?.fuel) || 0))), statLabel: "kept this week", list: w.slice(0, 4).map((r) => ({ t: r.title, s: r.data?.vehicle || date(r.date), v: moneyShort(r.amount) })) }; },
    },

    farm: {
      label: "Farm records", singular: "record", icon: "fa-wheat-awn", desc: "Planting, inputs, harvests and sales for each crop or animal.",
      views: ["list"], title: "Crop / animal", amount: "Cost or sale amount (₦)", date: { label: "Date" },
      fields: [{ k: "activity", label: "Activity", type: "select", options: ["Planting", "Input (fertiliser, feed, chemicals)", "Labour", "Harvest", "Sale"] }, { k: "qty", label: "Quantity", type: "number" }, { k: "unit", label: "Unit", type: "text", ph: "bags, kg, crates, birds" }, { k: "plot", label: "Plot / pen", type: "text" }, { k: "notes", label: "Notes", type: "textarea" }],
      meta: (r) => [r.data?.activity, r.data?.qty && `${r.data.qty} ${r.data.unit || ""}`, r.data?.plot],
      actions: ["farmledger"],
      widget: (rows) => { const by = {}; rows.forEach((r) => { const k = r.title; by[k] ??= { cost: 0, sale: 0 }; if (/sale/i.test(r.data?.activity || "")) by[k].sale += r.amount || 0; else by[k].cost += r.amount || 0; });
        return { stat: Object.keys(by).length, statLabel: "crops & animals", list: Object.entries(by).slice(0, 4).map(([k, v]) => ({ t: k, s: `Spent ${moneyShort(v.cost)}`, v: moneyShort(v.sale - v.cost), red: v.sale < v.cost })) }; },
    },

    listings: {
      label: "Listings", singular: "listing", icon: "fa-building", desc: "Properties you're handling, viewings, and the commission when they close.",
      views: ["board", "list"], title: "Property", party: "Landlord / owner", amount: "Price / rent (₦)", images: 6,
      statuses: [ST("available", "Available", "yellow"), ST("viewing", "Viewings", "ink"), ST("closed", "Let / sold", "blue")], def: "available",
      fields: [{ k: "type", label: "Type", type: "select", options: ["Self-contain", "Flat", "Duplex", "Shop", "Land", "Office", "Other"] }, { k: "location", label: "Location", type: "text" }, { k: "commission", label: "Commission (%)", type: "number", ph: "10" }, { k: "notes", label: "Notes", type: "textarea" }],
      meta: (r) => [r.data?.type, r.data?.location, r.data?.commission && r.data.commission + "% commission"],
      actions: ["commission"],
      widget: (rows) => ({ stat: rows.filter((r) => r.status !== "closed").length, statLabel: "active listings", list: rows.filter((r) => r.status !== "closed").slice(0, 4).map((r) => ({ t: r.title, s: r.data?.location || "", v: moneyShort(r.amount) })) }),
    },

    content: {
      label: "Content planner", singular: "post", icon: "fa-photo-film", desc: "Plan posts across platforms and track brand deals until they pay.",
      views: ["board", "calendar", "list"], title: "Post / idea", party: "Brand (if paid)", amount: "Deal amount (₦)", date: { label: "Post date", time: true },
      statuses: [ST("idea", "Idea"), ST("draft", "Drafting", "yellow"), ST("scheduled", "Scheduled", "ink"), ST("posted", "Posted", "blue")], def: "idea",
      fields: [{ k: "platform", label: "Platform", type: "select", options: ["Instagram", "TikTok", "YouTube", "X", "Facebook", "LinkedIn", "Snapchat"] }, { k: "dealPaid", label: "Brand has paid", type: "toggle" }, { k: "notes", label: "Notes / script", type: "textarea" }],
      meta: (r) => [r.data?.platform, r.amount ? (r.data?.dealPaid ? "Deal paid" : "Deal unpaid") : ""],
      actions: ["dealpaid"],
      widget: (rows) => { const up = rows.filter((r) => r.status !== "posted" && r.date >= startOfDay()).sort((a, b) => a.date - b.date);
        return { stat: up.length, statLabel: "coming up", list: up.slice(0, 4).map((r) => ({ t: r.title, s: (r.data?.platform || "") + " · " + date(r.date), v: r.amount ? moneyShort(r.amount) : "" })) }; },
      agenda: (r) => r.status !== "posted" && r.date ? { at: r.date, text: `Post: ${r.title}${r.data?.platform ? " (" + r.data.platform + ")" : ""}` } : null,
    },

    events: {
      label: "Events", singular: "event", icon: "fa-champagne-glasses", desc: "Each event's budget, vendors and client payments, with your profit worked out.",
      views: ["list", "board"], title: "Event name", party: "Client", amount: "Client pays (₦)", date: { label: "Event date" },
      statuses: [ST("planning", "Planning", "yellow"), ST("confirmed", "Confirmed", "ink"), ST("done", "Done", "blue")], def: "planning",
      fields: [{ k: "venue", label: "Venue", type: "text" }, { k: "received", label: "Client has paid (₦)", type: "money" }, { k: "vendors", label: "Vendors & costs", type: "lines", cols: ["Vendor / item", "Cost (₦)"] }, { k: "notes", label: "Notes", type: "textarea" }],
      meta: (r) => { const cost = lineTotal(r, "vendors"); return [r.data?.venue, `Costs ${moneyShort(cost)}`, `Profit ${moneyShort((r.amount || 0) - cost)}`]; },
      actions: ["eventpay"],
      widget: (rows) => { const up = rows.filter((r) => r.status !== "done" && r.date).sort((a, b) => a.date - b.date); return { stat: up.length, statLabel: "upcoming", list: up.slice(0, 4).map((r) => ({ t: r.title, s: date(r.date), v: moneyShort((r.amount || 0) - (Number(r.data?.received) || 0)) + " due" })) }; },
      agenda: (r) => r.status !== "done" && r.date ? { at: r.date, text: `Event: ${r.title}` } : null,
    },

    snippets: {
      label: "Code snippets", singular: "snippet", icon: "fa-code", desc: "Reusable code, commands and configs, searchable and one tap to copy.",
      views: ["list"], title: "Snippet name",
      fields: [{ k: "lang", label: "Language", type: "select", options: ["JavaScript", "TypeScript", "Python", "PHP", "SQL", "HTML", "CSS", "Bash", "JSON", "Dart", "Kotlin", "Swift", "Go", "Java", "C#", "Other"] }, { k: "tags", label: "Tags", type: "text", ph: "convex, auth, regex" }, { k: "code", label: "Code", type: "code" }],
      meta: (r) => [r.data?.lang, r.data?.tags, (r.data?.code || "").split("\n").length + " lines"],
      preview: (r) => r.data?.code ? `<pre class="bz-code text-[12px] leading-relaxed max-h-36 overflow-hidden">${esc(r.data.code.slice(0, 600))}</pre>` : "",
      actions: ["copy"],
      widget: (rows) => ({ stat: rows.length, statLabel: "snippets saved", list: rows.slice(0, 4).map((r) => ({ t: r.title, s: r.data?.lang || "", v: "" })) }),
    },

    cases: {
      label: "Cases", singular: "case", icon: "fa-gavel", desc: "Matters, court dates, suit numbers and fees, with reminders for every hearing.",
      views: ["list", "board", "calendar"], title: "Case / matter", party: "Client", amount: "Agreed fee (₦)", date: { label: "Next court date", time: true },
      statuses: [ST("active", "Active", "yellow"), ST("adjourned", "Adjourned", "ink"), ST("closed", "Closed", "blue")], def: "active",
      fields: [{ k: "court", label: "Court / venue", type: "text" }, { k: "suit", label: "Suit / file number", type: "text" }, { k: "opposing", label: "Other party", type: "text" }, { k: "paid", label: "Fee paid so far (₦)", type: "money" }, { k: "phone", label: "Client phone", type: "tel" }, { k: "notes", label: "Notes", type: "textarea" }],
      meta: (r) => [r.data?.suit, r.data?.court, r.date && "Next: " + date(r.date), (r.amount || 0) > (Number(r.data?.paid) || 0) ? "Fee owing " + moneyShort((r.amount || 0) - (Number(r.data?.paid) || 0)) : ""],
      actions: ["collect", "whatsapp"], paidKey: "paid",
      widget: (rows) => { const up = rows.filter((r) => r.status !== "closed" && r.date >= startOfDay()).sort((a, b) => a.date - b.date); return { stat: up.length, statLabel: "hearings coming", list: up.slice(0, 4).map((r) => ({ t: r.title, s: date(r.date) + (r.data?.court ? " · " + r.data.court : ""), v: "" })) }; },
      agenda: (r) => r.status !== "closed" && r.date ? { at: r.date, text: `Court: ${r.title}${r.data?.court ? " (" + r.data.court + ")" : ""}` } : null,
    },

    pos: {
      label: "POS transactions", singular: "transaction", icon: "fa-credit-card", desc: "Withdrawals, deposits and transfers with your charges, so you know your real profit each day.",
      views: ["list"], title: "Customer / description", amount: "Amount (₦)", date: { label: "Time", time: true },
      fields: [{ k: "type", label: "Type", type: "select", options: ["Withdrawal", "Deposit", "Transfer", "Bill payment", "Airtime / data"], def: "Withdrawal" }, { k: "charge", label: "Your charge (₦)", type: "money" }, { k: "fee", label: "Bank / terminal fee (₦)", type: "money" }, { k: "terminal", label: "Terminal / account", type: "text" }],
      meta: (r) => [r.data?.type, r.date && tm(r.date), "Profit " + money((Number(r.data?.charge) || 0) - (Number(r.data?.fee) || 0))],
      actions: ["posledger"],
      widget: (rows) => { const t0 = startOfDay(), td = rows.filter((r) => (r.date || r.createdAt) >= t0); return { stat: moneyShort(sum(td, (r) => (Number(r.data?.charge) || 0) - (Number(r.data?.fee) || 0))), statLabel: "profit today", list: td.slice(0, 4).map((r) => ({ t: r.data?.type || r.title, s: tm(r.date || r.createdAt), v: moneyShort(r.amount) })) }; },
    },

    gigs: {
      label: "Gigs", singular: "gig", icon: "fa-microphone", desc: "Shows, weddings and bookings with deposits, balances and dates.",
      views: ["list", "calendar", "board"], title: "Gig / event", party: "Client / organiser", amount: "Fee (₦)", date: { label: "Date & time", time: true },
      statuses: [ST("enquiry", "Enquiry"), ST("confirmed", "Confirmed", "yellow"), ST("done", "Done", "blue"), ST("cancelled", "Cancelled", "red")], def: "confirmed",
      fields: [{ k: "venue", label: "Venue", type: "text" }, { k: "paid", label: "Paid so far (₦)", type: "money" }, { k: "phone", label: "Client phone", type: "tel" }, { k: "notes", label: "Notes (set list, dress code…)", type: "textarea" }],
      meta: (r) => [r.data?.venue, r.date && date(r.date) + " · " + tm(r.date), (r.amount || 0) > (Number(r.data?.paid) || 0) ? "Balance " + moneyShort((r.amount || 0) - (Number(r.data?.paid) || 0)) : "Paid"],
      actions: ["collect", "whatsapp"], paidKey: "paid",
      widget: (rows) => { const up = rows.filter((r) => r.status !== "done" && r.status !== "cancelled" && r.date >= startOfDay()).sort((a, b) => a.date - b.date); return { stat: up.length, statLabel: "gigs coming", list: up.slice(0, 4).map((r) => ({ t: r.title, s: date(r.date) + (r.data?.venue ? " · " + r.data.venue : ""), v: moneyShort(r.amount) })) }; },
      agenda: (r) => r.status !== "done" && r.status !== "cancelled" && r.date ? { at: r.date, text: `Gig: ${r.title}${r.data?.venue ? " at " + r.data.venue : ""}` } : null,
    },

    bookings: {
      label: "Bookings", singular: "booking", icon: "fa-bed", desc: "Guests, rooms or apartments, check-in and check-out, and what's been paid.",
      views: ["calendar", "list", "board"], title: "Guest name", date: { label: "Check-in" },
      statuses: [ST("reserved", "Reserved", "yellow"), ST("in", "Checked in", "ink"), ST("out", "Checked out", "blue"), ST("cancelled", "Cancelled", "red")], def: "reserved",
      fields: [{ k: "unit", label: "Room / apartment", type: "text" }, { k: "nights", label: "Nights", type: "number", ph: "1" }, { k: "rate", label: "Rate per night (₦)", type: "money" }, { k: "paid", label: "Paid so far (₦)", type: "money" }, { k: "phone", label: "Guest phone", type: "tel" }, { k: "notes", label: "Notes", type: "textarea" }],
      calc: (d) => (Number(d.nights) || 1) * (Number(d.rate) || 0), paidKey: "paid",
      meta: (r) => [r.data?.unit, `${r.data?.nights || 1} night${(r.data?.nights || 1) > 1 ? "s" : ""}`, r.date && "In " + date(r.date), (r.amount || 0) > (Number(r.data?.paid) || 0) ? "Owes " + moneyShort((r.amount || 0) - (Number(r.data?.paid) || 0)) : "Paid"],
      actions: ["collect", "whatsapp"],
      widget: (rows) => { const t0 = startOfDay(), arr = rows.filter((r) => r.status === "reserved" && r.date >= t0 && r.date < t0 + DAY), inHouse = rows.filter((r) => r.status === "in"); return { stat: inHouse.length, statLabel: "guests in", list: [...arr.map((r) => ({ t: r.title, s: "Arriving today · " + (r.data?.unit || ""), v: moneyShort(r.amount) })), ...inHouse.map((r) => ({ t: r.title, s: (r.data?.unit || "") + " · in house", v: "" }))].slice(0, 4) }; },
      agenda: (r) => r.status === "reserved" && r.date ? { at: r.date, text: `Check-in: ${r.title}${r.data?.unit ? " (" + r.data.unit + ")" : ""}` } : null,
    },

    members: {
      label: "Members", singular: "member", icon: "fa-people-group", desc: "Your members, their dues and attendance, all in one list.",
      views: ["list"], title: "Member name", amount: "Dues per period (₦)",
      fields: [{ k: "group", label: "Group / unit / plan", type: "text" }, { k: "phone", label: "Phone", type: "tel" }, { k: "paid", label: "Paid so far (₦)", type: "money" }, { k: "joined", label: "Joined", type: "date" }],
      meta: (r) => { const owe = (r.amount || 0) - (Number(r.data?.paid) || 0), att = (r.data?.att || []).length; return [r.data?.group, `${att} time${att === 1 ? "" : "s"} present`, owe > 0 ? "Owes " + money(owe) : "Up to date"]; },
      actions: ["present", "collect", "whatsapp"], paidKey: "paid",
      widget: (rows) => { const t0 = startOfDay(), here = rows.filter((r) => (r.data?.att || []).includes(t0)).length, owing = rows.filter((r) => (r.amount || 0) > (Number(r.data?.paid) || 0));
        return { stat: `${here}/${rows.length}`, statLabel: "present today", list: owing.slice(0, 4).map((r) => ({ t: r.title, s: "Dues owing", v: moneyShort((r.amount || 0) - (Number(r.data?.paid) || 0)), red: true })) }; },
    },

    repairs: {
      label: "Repairs", singular: "repair", icon: "fa-mobile-screen-button", desc: "Devices in for repair: the fault, parts, status and when the customer collects.",
      views: ["board", "list"], title: "Device / item", party: "Customer", amount: "Charge (₦)", date: { label: "Promised date" },
      statuses: [ST("received", "Received"), ST("repairing", "Repairing", "yellow"), ST("ready", "Ready", "ink"), ST("collected", "Collected", "blue")], def: "received",
      fields: [{ k: "fault", label: "Fault", type: "textarea" }, { k: "serial", label: "IMEI / serial", type: "text" }, { k: "parts", label: "Parts cost (₦)", type: "money" }, { k: "phone", label: "Customer phone", type: "tel" }],
      meta: (r) => [r.data?.serial, r.date && "Promised " + date(r.date), r.data?.parts && "Parts " + moneyShort(r.data.parts)],
      actions: ["repairpaid", "whatsapp"],
      widget: (rows) => { const ready = rows.filter((r) => r.status === "ready"), open = rows.filter((r) => r.status !== "collected"); return { stat: open.length, statLabel: "devices in shop", list: (ready.length ? ready : open).slice(0, 4).map((r) => ({ t: r.title, s: (r.party || "") + (r.status === "ready" ? " · ready" : ""), v: moneyShort(r.amount) })) }; },
      agenda: (r) => r.status !== "collected" && r.date ? { at: r.date, text: `Repair due: ${r.title}${r.party ? " for " + r.party : ""}`, red: r.date < startOfDay() } : null,
    },


    // ---------- Business toolkit ----------
    staff: {
      label: "Staff & payroll", singular: "staff member", icon: "fa-id-badge", group: "business", desc: "Your team, their roles and salaries. Pay salaries in one tap and it goes into your ledger.",
      views: ["list", "board"], title: "Full name", amount: "Monthly salary (₦)", date: { label: "Start date" }, people: false,
      statuses: [ST("active", "Active", "blue"), ST("leave", "On leave", "yellow"), ST("left", "Left")], def: "active",
      fields: [{ k: "role", label: "Role / position", type: "text", ph: "Sales attendant" }, { k: "phone", label: "Phone", type: "tel" }, { k: "bank", label: "Bank & account number", type: "text" }, { k: "payday", label: "Payday (day of month)", type: "number", ph: "28" }, { k: "notes", label: "Notes", type: "textarea" }],
      meta: (r) => [r.data?.role, r.data?.lastPaid ? "Paid " + date(r.data.lastPaid) : "Not paid yet", r.data?.payday && "Payday: " + r.data.payday + "th"],
      actions: ["payroll", "whatsapp"],
      widget: (rows) => { const act = rows.filter((r) => r.status !== "left"), m0 = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(), due = act.filter((r) => !(r.data?.lastPaid >= m0));
        return { stat: moneyShort(sum(act, (r) => r.amount || 0)), statLabel: `monthly payroll · ${act.length} staff`, list: due.slice(0, 4).map((r) => ({ t: r.title, s: (r.data?.role || "Staff") + " · not paid this month", v: moneyShort(r.amount), red: r.data?.payday && new Date().getDate() > Number(r.data.payday) })) }; },
      agenda: (r) => { if (r.status === "left" || !r.data?.payday) return null; const d = new Date(), at = new Date(d.getFullYear(), d.getMonth(), Math.min(28, Number(r.data.payday))).getTime(); const m0 = new Date(d.getFullYear(), d.getMonth(), 1).getTime(); return r.data?.lastPaid >= m0 ? null : { at, text: `Pay salary: ${r.title}` }; },
    },
    suppliers: {
      label: "Suppliers", singular: "supplier", icon: "fa-truck-field", group: "business", desc: "Who you buy from, what they supply, and how much you still owe each of them.",
      views: ["list"], title: "Supplier name", amount: "Amount you owe (₦)",
      fields: [{ k: "supplies", label: "What they supply", type: "text", ph: "Fabric, thread" }, { k: "phone", label: "Phone", type: "tel" }, { k: "contact", label: "Contact person", type: "text" }, { k: "address", label: "Address / market", type: "text" }, { k: "terms", label: "Payment terms", type: "select", options: ["Cash", "7 days", "14 days", "30 days", "On delivery"] }, { k: "notes", label: "Notes", type: "textarea" }],
      meta: (r) => [r.data?.supplies, r.data?.terms, (r.amount || 0) > 0 ? "You owe " + money(r.amount) : "Nothing owed"],
      actions: ["supplierpay", "whatsapp"],
      widget: (rows) => { const owe = rows.filter((r) => (r.amount || 0) > 0).sort((a, b) => b.amount - a.amount); return { stat: moneyShort(sum(owe, (r) => r.amount)), statLabel: `owed to ${owe.length} supplier${owe.length === 1 ? "" : "s"}`, list: owe.slice(0, 4).map((r) => ({ t: r.title, s: r.data?.supplies || "", v: moneyShort(r.amount), red: true })) }; },
    },
    purchases: {
      label: "Purchase orders", singular: "purchase order", icon: "fa-cart-flatbed", group: "business", desc: "Order stock from suppliers, track deliveries, and post the cost to your ledger when it arrives.",
      views: ["board", "list"], title: "What you're ordering", party: "Supplier", date: { label: "Expected delivery" },
      statuses: [ST("draft", "Draft"), ST("ordered", "Ordered", "yellow"), ST("received", "Received", "blue"), ST("cancelled", "Cancelled", "red")], def: "ordered",
      fields: [{ k: "items", label: "Items", type: "lines" }, { k: "notes", label: "Notes", type: "textarea" }],
      calc: (d) => sum(d.items || [], (l) => (Number(l.qty) || 1) * (Number(l.price) || 0)),
      autoNumber: "PO", meta: (r) => [r.data?.number, r.date && (r.status === "received" ? "Delivered" : "Due " + date(r.date))], actions: ["poreceived", "pdf"],
      widget: (rows) => { const open = rows.filter((r) => r.status === "ordered").sort((a, b) => (a.date || 9e15) - (b.date || 9e15)); return { stat: open.length, statLabel: "orders on the way", list: open.slice(0, 4).map((r) => ({ t: r.party || r.title, s: r.date ? "Due " + date(r.date) : "No date", v: moneyShort(r.amount), red: r.date && r.date < startOfDay() })) }; },
      agenda: (r) => r.status === "ordered" && r.date ? { at: r.date, text: `Delivery: ${r.title}${r.party ? " from " + r.party : ""}`, red: r.date < startOfDay() } : null,
    },
    leads: {
      label: "Sales pipeline", singular: "lead", icon: "fa-filter-circle-dollar", group: "business", desc: "Track every potential customer from first contact to closed deal, and see what's in your pipeline.",
      views: ["board", "list"], title: "Lead / deal name", party: "Contact", amount: "Deal value (₦)", date: { label: "Next follow-up" },
      statuses: [ST("new", "New"), ST("contacted", "Contacted", "yellow"), ST("proposal", "Proposal sent", "ink"), ST("won", "Won", "blue"), ST("lost", "Lost", "red")], def: "new",
      fields: [{ k: "source", label: "Where they came from", type: "select", options: ["WhatsApp", "Instagram", "Referral", "Walk-in", "Website", "Phone call", "Other"] }, { k: "phone", label: "Phone", type: "tel" }, { k: "chance", label: "Chance of winning (%)", type: "number", ph: "50" }, { k: "notes", label: "Notes", type: "textarea" }],
      meta: (r) => [r.data?.source, r.date && "Follow up " + date(r.date), r.data?.chance && r.data.chance + "% likely"], actions: ["advance", "wonlead", "whatsapp"],
      widget: (rows) => { const open = rows.filter((r) => !["won", "lost"].includes(r.status)), won = rows.filter((r) => r.status === "won"); return { stat: moneyShort(sum(open, (r) => (r.amount || 0) * ((Number(r.data?.chance) || 50) / 100))), statLabel: `likely from ${open.length} open deal${open.length === 1 ? "" : "s"} · ${won.length} won`, list: open.sort((a, b) => (a.date || 9e15) - (b.date || 9e15)).slice(0, 4).map((r) => ({ t: r.title, s: (r.party || "") + (r.date ? " · follow up " + date(r.date) : ""), v: moneyShort(r.amount), red: r.date && r.date < startOfDay() })) }; },
      agenda: (r) => !["won", "lost"].includes(r.status) && r.date ? { at: r.date, text: `Follow up: ${r.title}`, red: r.date < startOfDay() } : null,
    },
    assets: {
      label: "Assets & equipment", singular: "asset", icon: "fa-toolbox", group: "business", desc: "Machines, vehicles, laptops and generators: what you own, what it's worth, and when it needs servicing.",
      views: ["list"], title: "Asset name", amount: "Purchase price (₦)", date: { label: "Next service" },
      statuses: [ST("working", "Working", "blue"), ST("repair", "Needs repair", "yellow"), ST("sold", "Sold / disposed")], def: "working",
      fields: [{ k: "bought", label: "Date bought", type: "date" }, { k: "life", label: "Useful life (years)", type: "number", ph: "5" }, { k: "serial", label: "Serial / plate number", type: "text" }, { k: "location", label: "Where it is", type: "text" }, { k: "notes", label: "Notes", type: "textarea" }],
      meta: (r) => { const v = assetValue(r); return [r.data?.serial, "Worth about " + money(v), r.date && "Service " + date(r.date)]; },
      actions: [],
      widget: (rows) => { const own = rows.filter((r) => r.status !== "sold"); return { stat: moneyShort(sum(own, assetValue)), statLabel: `value of ${own.length} asset${own.length === 1 ? "" : "s"} today`, list: own.filter((r) => r.date).sort((a, b) => a.date - b.date).slice(0, 4).map((r) => ({ t: r.title, s: "Service " + date(r.date), v: moneyShort(assetValue(r)), red: r.date < startOfDay() })) }; },
      agenda: (r) => r.status !== "sold" && r.date ? { at: r.date, text: `Service due: ${r.title}`, red: r.date < startOfDay() } : null,
    },
    agreements: {
      label: "Contracts", singular: "contract", icon: "fa-file-signature", group: "business", desc: "Leases, client contracts and supplier agreements, with renewal dates so nothing expires by surprise.",
      views: ["list", "board"], title: "Contract name", party: "With", amount: "Value (₦, optional)", date: { label: "Ends / renews on" },
      statuses: [ST("draft", "Draft"), ST("active", "Active", "blue"), ST("renew", "Up for renewal", "yellow"), ST("ended", "Ended")], def: "active",
      fields: [{ k: "start", label: "Start date", type: "date" }, { k: "type", label: "Type", type: "select", options: ["Client contract", "Shop / office lease", "Supplier agreement", "Employment", "Loan agreement", "Other"] }, { k: "terms", label: "Key terms", type: "doc" }],
      meta: (r) => [r.data?.type, r.date && "Ends " + date(r.date)], actions: [],
      widget: (rows) => { const soon = rows.filter((r) => r.status !== "ended" && r.date).sort((a, b) => a.date - b.date); return { stat: rows.filter((r) => r.status === "active" || r.status === "renew").length, statLabel: "active contracts", list: soon.slice(0, 4).map((r) => ({ t: r.title, s: (r.party || "") + " · ends " + date(r.date), v: r.amount ? moneyShort(r.amount) : "", red: r.date < startOfDay() + 30 * DAYMS })) }; },
      agenda: (r) => r.status !== "ended" && r.date && r.date < startOfDay() + 30 * DAYMS ? { at: r.date, text: `Contract ends: ${r.title}`, red: r.date < startOfDay() } : null,
    },
    budgets: {
      label: "Budgets", singular: "budget", icon: "fa-scale-balanced", group: "business", desc: "Set a spending limit for stock, transport, marketing or anything else, and see how much is left.",
      views: ["list"], title: "Budget name", amount: "Limit (₦)",
      fields: [{ k: "period", label: "Period", type: "select", options: ["This month", "This quarter", "This year", "One-off"] }, { k: "spent", label: "Spent so far (₦)", type: "money" }, { k: "notes", label: "Notes", type: "textarea" }],
      meta: (r) => { const left = (r.amount || 0) - (Number(r.data?.spent) || 0); return [r.data?.period, left >= 0 ? money(left) + " left" : "Over by " + money(-left)]; },
      preview: (r) => { const p = r.amount ? Math.min(100, Math.round(((Number(r.data?.spent) || 0) / r.amount) * 100)) : 0; return `<div class="h-2 rounded-full bg-paper overflow-hidden mt-2"><div class="h-full rounded-full ${p >= 100 ? "bg-danger" : p > 80 ? "bg-yellow" : "bg-blue"}" style="width:${p}%"></div></div>`; },
      actions: ["spend"],
      widget: (rows) => { const lim = sum(rows, (r) => r.amount || 0), sp = sum(rows, (r) => Number(r.data?.spent) || 0); return { stat: lim ? Math.round((sp / lim) * 100) + "%" : "0%", statLabel: "of your budgets used", list: rows.slice(0, 4).map((r) => { const left = (r.amount || 0) - (Number(r.data?.spent) || 0); return { t: r.title, s: r.data?.period || "", v: left >= 0 ? moneyShort(left) + " left" : "Over", red: left < 0 }; }) }; },
    },
    loans: {
      label: "Loans & debts", singular: "loan", icon: "fa-hand-holding-dollar", group: "business", desc: "Money you borrowed or lent: interest, repayments made, and the balance left.",
      views: ["list"], title: "Lender / borrower", amount: "Amount (₦)", date: { label: "Due date" },
      statuses: [ST("open", "Open", "yellow"), ST("cleared", "Cleared", "blue")], def: "open",
      fields: [{ k: "dir", label: "Type", type: "select", options: ["I borrowed", "I lent"], def: "I borrowed" }, { k: "rate", label: "Interest (% total)", type: "number", ph: "0" }, { k: "paid", label: "Repaid so far (₦)", type: "money" }, { k: "notes", label: "Notes", type: "textarea" }],
      meta: (r) => [r.data?.dir || "I borrowed", "Balance " + money(loanLeft(r)), r.date && "Due " + date(r.date)], actions: ["repay"], paidKey: "paid",
      widget: (rows) => { const open = rows.filter((r) => r.status !== "cleared"), mine = open.filter((r) => (r.data?.dir || "I borrowed") === "I borrowed"), lent = open.filter((r) => r.data?.dir === "I lent");
        return { stat: moneyShort(sum(mine, loanLeft)), statLabel: `you owe · ${moneyShort(sum(lent, loanLeft))} owed to you`, list: open.sort((a, b) => (a.date || 9e15) - (b.date || 9e15)).slice(0, 4).map((r) => ({ t: r.title, s: (r.data?.dir || "I borrowed") + (r.date ? " · due " + date(r.date) : ""), v: moneyShort(loanLeft(r)), red: r.date && r.date < startOfDay() })) }; },
      agenda: (r) => r.status !== "cleared" && r.date ? { at: r.date, text: `Loan due: ${r.title}`, red: r.date < startOfDay() } : null,
    },

    tasks: {
      label: "Tasks", singular: "task", icon: "fa-list-check", desc: "Plan your work: priorities, due dates, checklists, boards and a calendar.", core: true,
      views: ["list", "board", "calendar"], title: "Task", party: "For (client / project)", date: { label: "Due", time: true },
      statuses: [ST("todo", "To do"), ST("doing", "In progress", "yellow"), ST("review", "Review", "ink"), ST("done", "Done", "blue")], def: "todo",
      fields: [{ k: "priority", label: "Priority", type: "select", options: ["Urgent", "High", "Normal", "Low"], def: "Normal" }, { k: "assignee", label: "Assigned to", type: "text", ph: "Me" }, { k: "tags", label: "Tags", type: "text", ph: "design, client, urgent" }, { k: "checklist", label: "Checklist", type: "checklist" }, { k: "notes", label: "Description", type: "textarea" }],
      meta: (r) => [r.date && "Due " + date(r.date) + (new Date(r.date).getHours() ? " " + tm(r.date) : ""), r.data?.assignee, r.data?.tags],
      preview: (r) => { const c = r.data?.checklist || [], d = c.filter((x) => x.done).length, p = r.data?.priority; return `<div class="flex items-center gap-2 flex-wrap">${p && p !== "Normal" ? `<span class="bz-prio bz-prio-${p.toLowerCase()}"><i class="fa-solid fa-flag"></i>${p}</span>` : ""}${c.length ? `<span class="flex items-center gap-2 text-xs font-bold text-muted flex-1 min-w-[120px]"><span class="flex-1 h-1.5 rounded-full bg-paper overflow-hidden"><span class="block h-full bg-blue rounded-full" style="width:${Math.round((d / c.length) * 100)}%"></span></span>${d}/${c.length}</span>` : ""}</div>`; },
      overdue: (r) => r.status !== "done" && r.date && r.date < Date.now(),
      sort: (a, b) => (a.status === "done") - (b.status === "done") || (a.date || 9e15) - (b.date || 9e15),
      actions: ["complete", "advance"],
      widget: (rows) => { const open = rows.filter((r) => r.status !== "done").sort((a, b) => (a.date || 9e15) - (b.date || 9e15)), t0 = startOfDay();
        return { stat: open.filter((r) => r.date && r.date < t0 + DAY).length, statLabel: "due today or late", list: open.slice(0, 4).map((r) => ({ t: r.title, s: r.date ? (r.date < Date.now() ? "Overdue · " : "Due ") + date(r.date) : r.data?.priority || "", v: r.data?.priority === "Urgent" ? "Urgent" : "", red: r.date && r.date < Date.now() })) }; },
      agenda: (r) => r.status !== "done" && r.date ? { at: r.date, text: `Task: ${r.title}`, red: r.date < Date.now() } : null,
    },

    notes: {
      label: "Docs", singular: "doc", icon: "fa-note-sticky", desc: "Meeting notes, plans, how-tos and ideas, with headings, lists and checkboxes. Pin the important ones.", core: true,
      views: ["list"], title: "Title",
      fields: [{ k: "folder", label: "Folder", type: "text", ph: "Ideas, Clients, SOPs" }, { k: "pinned", label: "Pin to top", type: "toggle" }, { k: "body", label: "Write", type: "doc" }],
      meta: (r) => [r.data?.folder, "Edited " + date(r.updatedAt || r.createdAt), (r.data?.body || "").trim().split(/\s+/).filter(Boolean).length + " words"],
      preview: (r) => r.data?.body ? `<div class="text-[13px] text-muted leading-relaxed line-clamp-3 bz-md-prev">${md(r.data.body.slice(0, 400))}</div>` : "",
      sort: (a, b) => (!!b.data?.pinned - !!a.data?.pinned) || (b.updatedAt || 0) - (a.updatedAt || 0),
      badge: (r) => r.data?.pinned ? `<i class="fa-solid fa-thumbtack text-yellow-deep" title="Pinned"></i>` : "",
      actions: ["open", "pin"],
      widget: (rows) => ({ stat: rows.length, statLabel: "notes", list: rows.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 4).map((r) => ({ t: (r.data?.pinned ? "📌 " : "") + r.title, s: r.data?.folder || date(r.updatedAt || r.createdAt), v: "" })) }),
    },

    goals: {
      label: "Goals", singular: "goal", icon: "fa-bullseye", desc: "Set targets for sales, savings, clients or anything else, and watch your progress.", core: true,
      views: ["list"], title: "Goal", date: { label: "Target date" },
      fields: [{ k: "target", label: "Target", type: "number" }, { k: "current", label: "Progress so far", type: "number" }, { k: "unit", label: "Unit", type: "text", ph: "₦, clients, kg…" }, { k: "notes", label: "Why it matters", type: "textarea" }],
      meta: (r) => [r.date && "By " + date(r.date), r.date && r.date > Date.now() ? Math.ceil((r.date - Date.now()) / DAY) + " days left" : ""],
      preview: (r) => { const t = Number(r.data?.target) || 0, c = Number(r.data?.current) || 0, p = t ? Math.min(100, Math.round((c / t) * 100)) : 0, u = r.data?.unit || "", f = (n) => u === "₦" ? money(n) : n.toLocaleString("en-NG") + (u ? " " + u : "");
        return `<div><div class="flex justify-between items-baseline"><span class="bz-figure text-lg">${p}%</span><span class="text-xs text-muted font-semibold">${f(c)} of ${f(t)}</span></div><div class="h-2.5 rounded-full bg-paper overflow-hidden mt-2"><div class="h-full rounded-full ${p >= 100 ? "bg-blue" : "bg-gradient-to-r from-blue to-[#E4572E]"}" style="width:${p}%"></div></div></div>`; },
      actions: ["progress"],
      widget: (rows) => ({ stat: rows.filter((r) => (Number(r.data?.current) || 0) >= (Number(r.data?.target) || Infinity)).length + "/" + rows.length, statLabel: "goals hit", list: rows.slice(0, 4).map((r) => { const t = Number(r.data?.target) || 0; return { t: r.title, s: r.date ? "By " + date(r.date) : "", v: (t ? Math.min(100, Math.round(((Number(r.data?.current) || 0) / t) * 100)) : 0) + "%" }; }) }),
    },

    reports: {
      label: "Expense reports", singular: "report", icon: "fa-file-invoice-dollar", desc: "Group expenses, receipts and mileage into a report, export it as PDF and track it until you're paid back.", core: true,
      views: ["list", "board"], title: "Report name", party: "Submit to (client / employer)", date: { label: "Report date" },
      statuses: [ST("draft", "Draft"), ST("submitted", "Submitted", "yellow"), ST("approved", "Approved", "ink"), ST("reimbursed", "Reimbursed", "blue")], def: "draft",
      fields: [{ k: "items", label: "Expenses", type: "lines", cols: ["Expense", "Amount (₦)"] }, { k: "km", label: "Mileage (km)", type: "number" }, { k: "kmRate", label: "Rate per km (₦)", type: "money", ph: "150" }, { k: "reimbursable", label: "To be paid back to me", type: "toggle", def: true }, { k: "notes", label: "Notes / purpose", type: "textarea" }],
      calc: (d) => sum(d.items || [], (l) => Number(l.price) || 0) + (Number(d.km) || 0) * (Number(d.kmRate) || 0),
      meta: (r) => [(r.data?.items || []).length + " expense" + ((r.data?.items || []).length === 1 ? "" : "s"), r.data?.km && r.data.km + " km", r.data?.reimbursable === false ? "Not reimbursable" : ""],
      actions: ["addreceipts", "pdf", "expledger", "reimbursed"],
      widget: (rows) => { const open = rows.filter((r) => r.status !== "reimbursed" && r.data?.reimbursable !== false); return { stat: moneyShort(sum(open, (r) => r.amount)), statLabel: "to be paid back", list: open.slice(0, 4).map((r) => ({ t: r.title, s: (statusOf(M.reports, r.status)?.label || "") + (r.party ? " · " + r.party : ""), v: moneyShort(r.amount) })) }; },
    },

    jobs: {
      label: "Job cards", singular: "job", icon: "fa-toolbox", desc: "Each job from quote to done, with materials and what you earned.",
      views: ["board", "list"], title: "Job", party: "Client", amount: "Charge (₦)", date: { label: "Date" },
      statuses: [ST("quoted", "Quoted"), ST("progress", "In progress", "yellow"), ST("done", "Done", "ink"), ST("paid", "Paid", "blue")], def: "progress",
      fields: [{ k: "location", label: "Location", type: "text" }, { k: "phone", label: "Phone", type: "tel" }, { k: "materials", label: "Materials (₦)", type: "money" }, { k: "notes", label: "Details", type: "textarea" }],
      meta: (r) => [r.data?.location, r.data?.materials && "Materials " + moneyShort(r.data.materials)],
      actions: ["jobpaid", "whatsapp"],
      widget: (rows) => { const open = rows.filter((r) => r.status === "progress" || r.status === "quoted"); return { stat: open.length, statLabel: "open jobs", list: open.slice(0, 4).map((r) => ({ t: r.title, s: r.party || "", v: moneyShort(r.amount) })) }; },
    },
  };

  // tiny, safe markdown (escape first)
  function md(src) {
    const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|\W)_(.+?)_(?=\W|$)/g, "$1<i>$2</i>").replace(/`(.+?)`/g, '<code class="bg-paper rounded px-1">$1</code>');
    let out = "", list = false;
    for (const line of String(src).split("\n")) {
      const h = line.match(/^(#{1,3})\s+(.*)/), cb = line.match(/^\s*- \[( |x)\]\s?(.*)/i), li = line.match(/^\s*[-*]\s+(.*)/);
      if (!cb && !li && list) { out += "</ul>"; list = false; }
      if (h) out += `<div class="${["text-lg", "text-base", "text-[15px]"][h[1].length - 1]} font-extrabold mt-3 mb-1 text-ink">${inl(h[2])}</div>`;
      else if (cb) { if (!list) { out += '<ul class="space-y-1 my-1">'; list = true; } out += `<li class="flex gap-2 items-start"><i class="fa-${cb[1].trim() ? "solid fa-square-check text-blue" : "regular fa-square text-muted"} mt-1"></i><span class="${cb[1].trim() ? "line-through text-muted" : ""}">${inl(cb[2])}</span></li>`; }
      else if (li) { if (!list) { out += '<ul class="list-disc pl-5 space-y-1 my-1">'; list = true; } out += `<li>${inl(li[1])}</li>`; }
      else out += line.trim() ? `<p class="my-1">${inl(line)}</p>` : '<div class="h-2"></div>';
    }
    return out + (list ? "</ul>" : "");
  }

  // ---------------- helpers ----------------
  function jobModules(me) {
    const ks = [];
    [me.profession, ...(me.sideJobs || [])].filter(Boolean).forEach((p) => (PROFESSIONS.find((x) => x.k === p)?.mods || []).forEach((m) => !ks.includes(m) && ks.push(m)));
    return ks;
  }
  // job sections + anything switched on in "All sections"
  function myModules(me) { const ks = jobModules(me); (me.extraMods || []).forEach((m) => M[m] && !M[m].core && !ks.includes(m) && ks.push(m)); return ks.filter((k) => !M[k].core); }
  const prof = (k) => PROFESSIONS.find((x) => x.k === k);
  const CORE = ["tasks", "notes", "goals", "reports"];
  const myExtras = (me) => [...new Set([me.profession, ...(me.sideJobs || [])].flatMap((p) => prof(p)?.extras || []))];
  const href = (k, root = "") => root + "app/" + (k === "notes" ? "docs.html" : M[k].page || `m.html?k=${k}`);
  const tone = { yellow: "bz-chip-yellow", blue: "bz-chip-blue", red: "bz-chip-red", ink: "bz-chip-ready", "": "" };
  const statusOf = (cfg, k) => (cfg.statuses || []).find((s) => s.k === k);

  // ---------------- form ----------------
  let custCache = null;
  async function customers() { return (custCache ??= await api.q("customers:list")); }
  const MEASURES = ["Neck", "Chest / bust", "Waist", "Hip", "Shoulder", "Sleeve length", "Round sleeve", "Top length", "Trouser length", "Thigh", "Knee", "Ankle / bottom", "Gown length", "Cap size"];

  async function form(k, r = {}, onSaved) {
    const cfg = M[k], d = r.data || {}, custs = cfg.party ? await customers() : [];
    const isNew = !r._id;
    const field = (f) => {
      const id = "f-" + f.k, val = d[f.k] ?? (isNew ? f.def : undefined);
      if (f.type === "checklist") return `<div class="sm:col-span-2"><span class="bz-label">${f.label}</span><div data-check="${f.k}" class="space-y-1.5"></div><button type="button" data-addcheck="${f.k}" class="text-sm font-bold text-blue mt-2"><i class="fa-solid fa-plus mr-1"></i>Add item</button></div>`;
      if (f.type === "doc") return `<div class="sm:col-span-2"><div class="flex items-center justify-between"><span class="bz-label !mb-0">${f.label}</span><div class="flex gap-1" data-tools="${id}">${[["h", "fa-heading", "# "], ["b", "fa-bold", "**"], ["i", "fa-italic", "_"], ["l", "fa-list-ul", "- "], ["c", "fa-square-check", "- [ ] "]].map(([n, ic, t]) => `<button type="button" data-md="${t}" data-kind="${n}" class="w-8 h-8 rounded-lg hover:bg-paper text-sm" aria-label="${n}"><i class="fa-solid ${ic}"></i></button>`).join("")}</div></div><textarea id="${id}" data-k="${f.k}" class="bz-input mt-1.5 !text-[14px] !leading-relaxed" rows="14" placeholder="Start writing… use # for headings, - for lists, - [ ] for checkboxes">${esc(val || "")}</textarea></div>`;
      if (f.type === "code") return `<div class="sm:col-span-2"><label class="bz-label" for="${id}">${f.label}</label><textarea id="${id}" data-k="${f.k}" class="bz-input bz-code !text-[13px]" rows="12" spellcheck="false" placeholder="Paste your code">${esc(val || "")}</textarea></div>`;
      if (f.type === "textarea") return `<div class="sm:col-span-2"><label class="bz-label" for="${id}">${f.label}</label><textarea id="${id}" data-k="${f.k}" class="bz-input" rows="3" placeholder="${esc(f.ph || "")}">${esc(val || "")}</textarea></div>`;
      if (f.type === "select") return `<div><label class="bz-label" for="${id}">${f.label}</label><select id="${id}" data-k="${f.k}" class="bz-input"><option value="">—</option>${f.options.map((o) => `<option ${o === val ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></div>`;
      if (f.type === "toggle") return `<label class="flex items-center gap-2.5 font-semibold text-sm self-end py-2.5"><input type="checkbox" data-k="${f.k}" data-type="toggle" class="w-4 h-4 accent-[#121212]" ${val ? "checked" : ""}>${f.label}</label>`;
      if (f.type === "date") return `<div><label class="bz-label" for="${id}">${f.label}</label><input id="${id}" type="date" data-k="${f.k}" data-type="date" class="bz-input" value="${val ? dateInput(val) : ""}"></div>`;
      if (f.type === "lines") { const cols = f.cols || ["Item", "Qty", "Price (₦)"], two = cols.length === 2;
        return `<div class="sm:col-span-2"><div class="flex justify-between items-center"><span class="bz-label !mb-0">${f.label}</span><span class="text-xs text-muted">${cols.slice(1).join(" × ")}</span></div><div data-lines="${f.k}" data-two="${two ? 1 : ""}" class="space-y-2 mt-2"></div><button type="button" data-addline="${f.k}" class="text-sm font-bold text-blue mt-2"><i class="fa-solid fa-plus mr-1"></i>Add line</button></div>`; }
      if (f.type === "measure") return `<div class="sm:col-span-2"><span class="bz-label">${f.label}</span><div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${MEASURES.map((m) => `<label class="block"><span class="text-[11px] font-bold text-muted">${m}</span><input type="number" step="any" data-measure="${esc(m)}" class="bz-input !py-2" value="${esc(val?.[m] ?? "")}"></label>`).join("")}</div></div>`;
      const type = f.type === "money" || f.type === "number" ? "number" : f.type === "tel" ? "tel" : "text";
      return `<div><label class="bz-label" for="${id}">${f.label}</label><input id="${id}" type="${type}" ${type === "number" ? 'step="any" inputmode="decimal"' : ""} data-k="${f.k}" data-type="${f.type}" class="bz-input" placeholder="${esc(f.ph || "")}" value="${esc(val ?? "")}"></div>`;
    };
    const dt = cfg.date ? (r.date || (isNew ? (cfg.date.time ? Date.now() + 3600e3 : Date.now()) : null)) : null;
    const local = (t) => { const x = new Date(t - new Date(t).getTimezoneOffset() * 60000); return x.toISOString().slice(0, 16); };
    const m = modal(`<form class="p-6" autocomplete="off"><div class="flex items-center gap-3 pr-10"><span class="w-10 h-10 rounded-full bg-ink text-yellow grid place-items-center"><i class="fa-solid ${cfg.icon}"></i></span><h3 class="text-xl font-extrabold">${isNew ? "New " + cfg.singular : "Edit " + cfg.singular}</h3></div>
      <div class="grid sm:grid-cols-2 gap-3 mt-5">
        <div class="sm:col-span-2"><label class="bz-label" for="f-title">${cfg.title}</label><input id="f-title" class="bz-input" value="${esc(r.title || "")}" required></div>
        ${cfg.party ? `<div><label class="bz-label" for="f-party">${cfg.party}</label><input id="f-party" list="f-pl" class="bz-input" value="${esc(r.party || "")}"><datalist id="f-pl">${custs.map((c) => `<option value="${esc(c.name)}">`).join("")}</datalist></div>` : ""}
        ${cfg.date ? `<div><label class="bz-label" for="f-date">${cfg.date.label}</label><input id="f-date" type="${cfg.date.time ? "datetime-local" : "date"}" class="bz-input" value="${dt ? (cfg.date.time ? local(dt) : dateInput(dt)) : ""}"></div>` : ""}
        ${cfg.amount ? `<div><label class="bz-label" for="f-amount">${cfg.amount}</label><input id="f-amount" type="number" step="any" inputmode="decimal" class="bz-input" value="${r.amount ?? ""}"></div>` : ""}
        ${cfg.statuses ? `<div><label class="bz-label" for="f-status">Status</label><select id="f-status" class="bz-input">${cfg.statuses.map((s) => `<option value="${s.k}" ${(r.status || cfg.def || cfg.statuses[0].k) === s.k ? "selected" : ""}>${s.label}</option>`).join("")}</select></div>` : ""}
        ${cfg.fields.map(field).join("")}
        ${cfg.images ? `<div class="sm:col-span-2"><span class="bz-label">Photos</span><div class="flex flex-wrap gap-3 items-center" id="f-imgs"></div></div>` : ""}
        ${cfg.calc ? `<div class="sm:col-span-2 rounded-xl bg-paper px-4 py-3 flex justify-between font-bold"><span>Total</span><span class="bz-num" id="f-total">₦0</span></div>` : ""}
      </div>
      <div class="flex justify-between gap-2 mt-6">${!isNew ? `<button type="button" id="f-del" class="bz-btn bz-btn-danger" aria-label="Delete"><i class="fa-solid fa-trash"></i></button>` : "<span></span>"}
        <div class="flex gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary" data-busy="Saving…">Save</button></div></div></form>`, { wide: cfg.fields.some((f) => ["lines", "measure", "code", "doc", "checklist"].includes(f.type)) });
    const $ = (s) => m.el.querySelector(s);
    // lines
    const lineRow = (box, l = {}) => { const two = !!box.dataset.two, row = document.createElement("div"); row.className = `grid ${two ? "grid-cols-[1fr_8rem_2rem]" : "grid-cols-[1fr_4rem_7rem_2rem]"} gap-2`;
      row.innerHTML = `<input class="bz-input" data-l="name" value="${esc(l.name || "")}" placeholder="${two ? "Vendor / item" : "Item or service"}" aria-label="Item">${two ? "" : `<input class="bz-input" type="number" step="any" data-l="qty" value="${l.qty ?? 1}" aria-label="Quantity">`}<input class="bz-input" type="number" step="any" data-l="price" value="${l.price ?? ""}" placeholder="₦" aria-label="Amount"><button type="button" class="text-muted hover:text-danger" aria-label="Remove line"><i class="fa-solid fa-xmark"></i></button>`;
      row.querySelector("button").onclick = () => { row.remove(); calc(); }; box.appendChild(row); };
    m.el.querySelectorAll("[data-lines]").forEach((box) => { const ls = d[box.dataset.lines] || []; (ls.length ? ls : [{}]).forEach((l) => lineRow(box, l)); });
    m.el.querySelectorAll("[data-addline]").forEach((b) => (b.onclick = () => lineRow(m.el.querySelector(`[data-lines="${b.dataset.addline}"]`))));
    // checklist rows
    const checkRow = (box, it = {}) => { const row = document.createElement("div"); row.className = "flex items-center gap-2";
      row.innerHTML = `<input type="checkbox" class="w-4 h-4 accent-[#121212] shrink-0" ${it.done ? "checked" : ""} aria-label="Done"><input class="bz-input !py-2" value="${esc(it.text || "")}" placeholder="Subtask" aria-label="Subtask"><button type="button" class="text-muted hover:text-danger px-1" aria-label="Remove"><i class="fa-solid fa-xmark"></i></button>`;
      row.querySelector("button").onclick = () => row.remove(); box.appendChild(row); return row; };
    m.el.querySelectorAll("[data-check]").forEach((box) => { const ls = d[box.dataset.check] || []; (ls.length ? ls : [{}]).forEach((it) => checkRow(box, it)); });
    m.el.querySelectorAll("[data-addcheck]").forEach((b) => (b.onclick = () => checkRow(m.el.querySelector(`[data-check="${b.dataset.addcheck}"]`)).querySelectorAll("input")[1].focus()));
    // doc toolbar
    m.el.querySelectorAll("[data-tools]").forEach((tb) => { const ta = m.el.querySelector("#" + tb.dataset.tools); tb.onclick = (e) => { const b = e.target.closest("[data-md]"); if (!b) return;
      const s = ta.selectionStart, en = ta.selectionEnd, sel = ta.value.slice(s, en), t = b.dataset.md, inline = b.dataset.kind === "b" || b.dataset.kind === "i";
      const ins = inline ? t + (sel || "text") + t : (s && ta.value[s - 1] !== "\n" ? "\n" : "") + t + sel; ta.setRangeText(ins, s, en, "end"); ta.focus(); }; });
    const readData = () => { const o = { ...d };
      m.el.querySelectorAll("[data-k]").forEach((el) => { const t = el.dataset.type; o[el.dataset.k] = t === "toggle" ? el.checked : t === "date" ? fromDateInput(el.value) : (t === "money" || t === "number") ? (el.value === "" ? undefined : Number(el.value)) : el.value || undefined; });
      m.el.querySelectorAll("[data-lines]").forEach((box) => { o[box.dataset.lines] = [...box.children].map((row) => ({ name: row.querySelector('[data-l="name"]').value.trim(), qty: row.querySelector('[data-l="qty"]') ? Number(row.querySelector('[data-l="qty"]').value) || 1 : 1, price: Number(row.querySelector('[data-l="price"]').value) || 0 })).filter((l) => l.name); });
      m.el.querySelectorAll("[data-check]").forEach((box) => { o[box.dataset.check] = [...box.children].map((row) => { const [c, t] = row.querySelectorAll("input"); return { text: t.value.trim(), done: c.checked }; }).filter((x) => x.text); });
      if (m.el.querySelector("[data-measure]")) { const mm = {}; m.el.querySelectorAll("[data-measure]").forEach((i) => { if (i.value !== "") mm[i.dataset.measure] = Number(i.value); }); o.m = mm; }
      return o; };
    function calc() { if (cfg.calc) $("#f-total").textContent = money(cfg.calc(readData())); }
    m.el.querySelector("form").addEventListener("input", calc); calc();
    // images
    let imgIds = [...(r.imageIds || [])], imgUrls = [...(r.imageUrls || [])];
    const drawImgs = () => { const box = $("#f-imgs"); if (!box) return;
      box.innerHTML = imgUrls.map((u, i) => `<span class="relative"><img src="${esc(u)}" alt="" class="w-16 h-16 rounded-full object-cover ring-2 ring-line"><button type="button" data-rm="${i}" class="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-ink text-white text-[10px]" aria-label="Remove photo"><i class="fa-solid fa-xmark"></i></button></span>`).join("")
        + (imgIds.length < cfg.images ? `<label class="w-16 h-16 rounded-full border-2 border-dashed border-[#D6D6CF] grid place-items-center text-muted cursor-pointer hover:border-blue hover:text-blue"><i class="fa-solid fa-camera"></i><input type="file" accept="image/*" ${cfg.images > 1 ? "multiple" : ""} class="sr-only"></label>` : "");
      box.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = () => { imgIds.splice(+b.dataset.rm, 1); imgUrls.splice(+b.dataset.rm, 1); drawImgs(); }));
      const inp = box.querySelector("input[type=file]"); if (inp) inp.onchange = async (e) => {
        for (const f of [...e.target.files].slice(0, cfg.images - imgIds.length)) { try { const blob = await shrink(f), url = await api.m("records:uploadUrl"); const res = await fetch(url, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob });
          imgIds.push((await res.json()).storageId); imgUrls.push(URL.createObjectURL(blob)); } catch (err) { toast("Upload failed", "err"); } }
        drawImgs(); }; };
    drawImgs();
    if ($("#f-del")) $("#f-del").onclick = async () => { if (!(await BZ.confirm(`Move this ${cfg.singular} to the recycle bin? You can restore it for 30 days.`, { ok: "Move to bin" }))) return; const tid = await api.m("records:remove", { id: r._id }); m.close(); toast(`Moved to the recycle bin`, "ok", { icon: "fa-trash", action: { label: "Undo", run: async () => { await api.m("trash:restore", { id: tid }); toast("Brought back"); onSaved && onSaved(); } } }); onSaved && onSaved(); };
    m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); busy(m.el.querySelector("[data-busy]"), async () => {
      const data = readData(), party = $("#f-party")?.value.trim() || undefined, c = party ? custs.find((x) => x.name.toLowerCase() === party.toLowerCase()) : null;
      if (cfg.autoNumber && !data.number) data.number = `${cfg.autoNumber}-${String(Date.now()).slice(-6)}`;
      const dv = $("#f-date")?.value; const dateVal = dv ? (cfg.date.time ? new Date(dv).getTime() : fromDateInput(dv)) : undefined;
      await api.m("records:save", { id: r._id, module: k, title: $("#f-title").value, party, partyId: c?._id, date: dateVal,
        amount: cfg.calc ? cfg.calc(data) : $("#f-amount") && $("#f-amount").value !== "" ? Number($("#f-amount").value) : undefined,
        status: $("#f-status")?.value, data, isPublic: k === "portfolio" ? data.public !== false : undefined, imageIds: cfg.images ? imgIds : undefined });
      m.close(); toast(`${cfg.singular[0].toUpperCase() + cfg.singular.slice(1)} saved`); onSaved && onSaved(); }).catch(() => {}); };
    setTimeout(() => $("#f-title").focus(), 50);
  }
  async function shrink(file) {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
    const s = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = img.width * s; c.height = img.height * s;
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return await new Promise((r) => c.toBlob(r, "image/jpeg", 0.84));
  }

  // ---------------- actions ----------------
  async function ask(title, fields) {
    return new Promise((resolve) => {
      const m = modal(`<form class="p-6 space-y-4"><h3 class="text-xl font-extrabold pr-10">${title}</h3>${fields.map((f) => `<div><label class="bz-label" for="a-${f.k}">${f.label}</label>${f.options ? `<select id="a-${f.k}" class="bz-input">${f.options.map((o) => `<option>${o}</option>`).join("")}</select>` : `<input id="a-${f.k}" type="${f.type || "number"}" step="any" class="bz-input" value="${esc(f.v ?? "")}">`}</div>`).join("")}
        <div class="flex justify-end gap-2"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary">Save</button></div></form>`);
      let done = false; m.el.addEventListener("click", (e) => { if (!done && (e.target.closest("[data-close]") || e.target === m.el)) { done = true; resolve(null); } });
      m.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); done = true; const o = {}; fields.forEach((f) => { const v = m.el.querySelector("#a-" + f.k).value; o[f.k] = f.options || f.type === "text" ? v : Number(v) || 0; }); m.close(); resolve(o); };
    });
  }
  const ledger = (r, entries, status) => api.m("records:toLedger", { id: r._id, entries, status });
  const ACTIONS = {

    payroll: { label: "Pay salary", icon: "fa-money-check-dollar", show: (r) => r.status !== "left", run: async (r) => { const p = await ask(`Pay ${r.title}`, [{ k: "a", label: "Amount (₦)", v: r.amount || "" }, { k: "method", label: "Paid by", options: Slat.METHODS }]); if (!p || !p.a) return;
      await api.m("records:patchData", { id: r._id, data: { lastPaid: Date.now(), payments: [...(r.data?.payments || []), { at: Date.now(), a: p.a }] } }); await ledger(r, [{ type: "expense", amount: p.a, item: `Salary: ${r.title}`, category: "Salaries", method: p.method }]); toast("Salary paid and added to your ledger"); } },
    supplierpay: { label: "Pay supplier", icon: "fa-money-bill-transfer", show: (r) => (r.amount || 0) > 0, run: async (r) => { const p = await ask(`Pay ${r.title}`, [{ k: "a", label: "Amount (₦)", v: r.amount || "" }, { k: "method", label: "Paid by", options: Slat.METHODS }]); if (!p || !p.a) return;
      await api.m("records:patchData", { id: r._id, amount: Math.max(0, (r.amount || 0) - p.a) }); await ledger(r, [{ type: "expense", amount: p.a, item: `Paid supplier: ${r.title}`, category: "Stock / inventory", method: p.method }]); toast("Payment recorded"); } },
    poreceived: { label: "Received", icon: "fa-box-open", show: (r) => r.status === "ordered" || r.status === "draft", run: async (r) => { const p = await ask("Stock received", [{ k: "a", label: "Amount paid (₦)", v: r.amount || "" }, { k: "method", label: "Paid by", options: Slat.METHODS }]); if (!p) return;
      await ledger(r, [{ type: "expense", amount: p.a || 0, item: `Purchase: ${r.data?.number || ""} ${r.title}`.trim(), category: "Stock / inventory", method: p.method }], "received"); toast("Marked received and added to your ledger"); } },
    wonlead: { label: "Won", icon: "fa-trophy", show: (r) => !["won", "lost"].includes(r.status), run: async (r) => { await api.m("records:patchData", { id: r._id, status: "won" }); toast("🎉 Deal won! Create an invoice from Invoices when you're ready."); } },
    spend: { label: "Add spending", icon: "fa-minus", run: async (r) => { const p = await ask(`Spent from ${r.title}`, [{ k: "a", label: "Amount (₦)", v: "" }, { k: "item", label: "What for", v: "" }]); if (!p || !p.a) return;
      await api.m("records:patchData", { id: r._id, data: { spent: (Number(r.data?.spent) || 0) + p.a } }); await ledger(r, [{ type: "expense", amount: p.a, item: p.item ? `${p.item} (${r.title})` : r.title, category: "Other" }]); toast("Spending added"); } },
    repay: { label: "Repayment", icon: "fa-rotate-left", show: (r) => r.status !== "cleared", run: async (r) => { const left = loanLeft(r); const p = await ask(`Repayment: ${r.title}`, [{ k: "a", label: "Amount (₦)", v: left || "" }, { k: "method", label: "Paid by", options: Slat.METHODS }]); if (!p || !p.a) return;
      const paid = (Number(r.data?.paid) || 0) + p.a, lent = r.data?.dir === "I lent"; await api.m("records:patchData", { id: r._id, data: { paid }, status: paid >= (r.amount || 0) * (1 + (Number(r.data?.rate) || 0) / 100) ? "cleared" : "open" });
      await ledger(r, [{ type: lent ? "sale" : "expense", amount: p.a, item: `Loan ${lent ? "repayment from" : "repayment to"} ${r.title}`, category: lent ? "Other" : "Other", method: p.method }]); toast("Repayment recorded"); } },
    done: { label: "Mark done", icon: "fa-check", show: (r) => (r.status || "booked") === "booked", run: async (r) => { const p = await ask("Mark done", [{ k: "amount", label: "Amount received (₦)", v: r.amount || "" }, { k: "method", label: "Paid by", options: Slat.METHODS }]); if (!p) return;
      await ledger(r, [{ type: "sale", amount: p.amount, item: r.title, category: "Services", method: p.method }], "done"); toast("Done. Payment added to your ledger"); } },
    paid: { label: "Mark paid", icon: "fa-circle-check", show: (r) => r.status !== "paid", run: async (r) => { const p = await ask("Invoice paid", [{ k: "amount", label: "Amount received (₦)", v: r.amount }, { k: "method", label: "Paid by", options: Slat.METHODS }]); if (!p) return;
      await ledger(r, [{ type: "sale", amount: p.amount, item: `${r.data?.number || "Invoice"} · ${r.title}`, category: "Services", method: p.method }], "paid"); toast("Paid. Added to your ledger"); } },
    pdf: { label: "PDF", icon: "fa-download", run: (r, k) => pdf(r, k) },
    paylink: { label: "Payment link", icon: "fa-link", show: (r) => r.status !== "paid", run: async (r) => {
      const t = await api.m("invoicepay:payLink", { id: r._id }), url = new URL(BZ.ROOT + "pay.html?t=" + t, location.href).href;
      const po = await api.q("invoicepay:payoutStatus").catch(() => null);
      const msg = `Hello ${r.party || ""}, here's your invoice ${r.data?.number || ""} for ${money(r.amount)}${r.data?.due ? ", due " + date(r.data.due) : ""}. You can pay here: ${url}\nThank you, ${BZ.me.businessName}.`;
      const m = BZ.modal(`<div class="p-6"><h3 class="text-xl font-semibold pr-10">Payment link</h3><p class="text-sm text-muted mt-1">Send this to ${esc(r.party || "your customer")}. They see the invoice and can pay ${po ? "by card, transfer or USSD" : "by bank transfer"}.</p>
        <div class="pl-box mt-4"><i class="fa-solid fa-link"></i><input readonly value="${esc(url)}" aria-label="Payment link"><button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" data-copy>Copy</button></div>
        ${po ? `<p class="pl-ok mt-3"><i class="fa-solid fa-circle-check"></i><span>Online payments go to ${esc(po.bankName)} ••••${esc(po.last4)}. When they pay, this invoice is marked paid by itself.</span></p>`
          : `<p class="pl-warn mt-3"><i class="fa-solid fa-circle-info"></i><span>Want customers to pay by card or transfer through Paystack? <a href="profile.html#payouts" class="underline font-semibold">Connect your bank in Profile</a>. Until then the page shows your bank details.</span></p>`}
        <div class="flex flex-wrap gap-2 mt-5"><a class="bz-btn bz-btn-primary" target="_blank" rel="noopener" href="https://wa.me/${(r.data?.phone || "").replace(/[^\d]/g, "").replace(/^0/, "234")}?text=${encodeURIComponent(msg)}"><i class="fa-brands fa-whatsapp"></i>Send on WhatsApp</a><a class="bz-btn bz-btn-ghost" href="${esc(url)}" target="_blank" rel="noopener"><i class="fa-solid fa-eye"></i>See what they see</a></div></div>`);
      m.el.querySelector("[data-copy]").onclick = async () => { try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch { m.el.querySelector("input").select(); } }; } },
    convert: { label: "Make invoice", icon: "fa-file-invoice", show: (r) => r.status !== "accepted", run: async (r) => { if (!(await BZ.confirm(`Turn “${r.title}” into an invoice for ${money(r.amount || 0)}? The quote will be marked accepted.`, { ok: "Make invoice", danger: false }))) return; await api.m("records:save", { module: "invoices", title: r.title, party: r.party, partyId: r.partyId, date: Date.now(), amount: r.amount, status: "sent", data: { items: r.data?.items || [], taxRate: r.data?.taxRate, number: "INV-" + String(Date.now()).slice(-6), due: Date.now() + 7 * DAY, notes: r.data?.notes } });
      await api.m("records:patchData", { id: r._id, status: "accepted" }); toast("Invoice created in Invoices"); } },
    whatsapp: { label: "WhatsApp", icon: "fa-brands fa-whatsapp", run: (r, k) => { const phone = r.data?.phone || ""; const msg = {
      appointments: `Hello ${r.party || ""}, this is a reminder of your ${r.title} on ${r.date ? date(r.date) + " at " + tm(r.date) : "the booked date"}. Thank you, ${BZ.me.businessName}.`,
      invoices: `Hello ${r.party || ""}, here's your invoice ${r.data?.number || ""} for ${money(r.amount)}${r.data?.due ? ", due " + date(r.data.due) : ""}. Thank you, ${BZ.me.businessName}.`,
      quotes: `Hello ${r.party || ""}, here's our quote ${r.data?.number || ""} for ${r.title}: ${money(r.amount)}. Thank you, ${BZ.me.businessName}.`,
      students: `Hello, this is ${BZ.me.businessName} about ${r.title}. ${(r.amount || 0) > (Number(r.data?.paid) || 0) ? "School fees balance: " + money((r.amount || 0) - (Number(r.data?.paid) || 0)) + "." : "Fees are fully paid. Thank you!"}`,
      jobs: `Hello ${r.party || ""}, about the job "${r.title}": ${money(r.amount)}. Thank you, ${BZ.me.businessName}.`,
      cases: `Hello ${r.party || ""}, a reminder about ${r.title}${r.date ? ": next court date " + date(r.date) + " at " + tm(r.date) : ""}${r.data?.court ? ", " + r.data.court : ""}. ${BZ.me.businessName}.`,
      gigs: `Hello ${r.party || ""}, confirming ${r.title} on ${r.date ? date(r.date) + " at " + tm(r.date) : "the agreed date"}${r.data?.venue ? " at " + r.data.venue : ""}. Balance: ${money(Math.max(0, (r.amount || 0) - (Number(r.data?.paid) || 0)))}. Thank you!`,
      bookings: `Hello ${r.title}, your booking${r.data?.unit ? " for " + r.data.unit : ""} is confirmed: check-in ${r.date ? date(r.date) : ""}, ${r.data?.nights || 1} night(s). ${(r.amount || 0) > (Number(r.data?.paid) || 0) ? "Balance: " + money((r.amount || 0) - (Number(r.data?.paid) || 0)) + "." : "Fully paid."} ${BZ.me.businessName}`,
      members: `Hello ${r.title}, this is ${BZ.me.businessName}. ${(r.amount || 0) > (Number(r.data?.paid) || 0) ? "Your dues balance is " + money((r.amount || 0) - (Number(r.data?.paid) || 0)) + "." : "Thank you, your dues are up to date."}`,
      repairs: `Hello ${r.party || ""}, your ${r.title} ${r.status === "ready" ? "is ready for pickup" : "is with us"}. Charge: ${money(r.amount)}. ${BZ.me.businessName}.` }[k] || r.title;
      window.open(Slat.wa(phone, msg), "_blank"); } },
    share: { label: "Share", icon: "fa-share-nodes", run: async (r, k) => { const text = k === "measurements" ? `${r.party || ""} · ${r.title}\n` + Object.entries(r.data?.m || {}).map(([a, b]) => `${a}: ${b} ${r.data?.unit || ""}`).join("\n") : r.title;
      if (k === "portfolio") return shareLink("work.html"); if (navigator.share) try { await navigator.share({ text }); return; } catch {} await navigator.clipboard.writeText(text); toast("Copied"); } },
    order: { label: "New order", icon: "fa-bag-shopping", run: (r) => Slat.orderForm({ customerName: r.party || "", note: `${r.title}: ` + Object.entries(r.data?.m || {}).map(([a, b]) => `${a} ${b}`).join(", ") }, () => toast("Order saved")) },
    timer: { show: (r) => r.status !== "done" || r.data?.timerStart, label: (r) => (r.data?.timerStart ? "Stop timer" : "Start timer"), icon: (r) => (r.data?.timerStart ? "fa-stop" : "fa-play"), run: async (r) => {
      if (r.data?.timerStart) { const mins = Math.max(1, Math.round((Date.now() - r.data.timerStart) / 60000)); await api.m("records:patchData", { id: r._id, data: { timerStart: null, time: [...(r.data.time || []), { at: Date.now(), mins }] } }); toast(`Logged ${hrs(mins)}`); }
      else { await api.m("records:patchData", { id: r._id, status: "active", data: { timerStart: Date.now() } }); toast("Timer started"); } } },
    files: { label: "Files", icon: "fa-folder-open", run: (r) => { location.href = `files.html?project=${r._id}&name=${encodeURIComponent(r.title)}`; } },
    copy: { label: "Copy code", icon: "fa-copy", run: async (r) => { await navigator.clipboard.writeText(r.data?.code || ""); toast("Copied"); } },
    collect: { label: "Payment", icon: "fa-money-bill", show: (r) => (r.amount || 0) > (Number(r.data?.paid) || 0), run: async (r, k) => { const owe = (r.amount || 0) - (Number(r.data?.paid) || 0); const p = await ask(`Payment: ${r.title}`, [{ k: "a", label: "Amount received (₦)", v: owe > 0 ? owe : "" }, { k: "method", label: "Paid by", options: Slat.METHODS }]); if (!p || !p.a) return;
      await api.m("records:patchData", { id: r._id, data: { paid: (Number(r.data?.paid) || 0) + p.a } }); await ledger(r, [{ type: "sale", amount: p.a, item: `${M[k].singular[0].toUpperCase() + M[k].singular.slice(1)}: ${r.title}`, category: "Services", method: p.method }]); toast("Payment recorded in your ledger"); } },
    posledger: { label: "To ledger", icon: "fa-book", show: (r) => !(r.entryIds || []).length, run: async (r) => { await ledger(r, [{ type: "sale", amount: Number(r.data?.charge) || 0, item: `POS charge: ${r.data?.type || r.title}`, category: "Services" }, { type: "expense", amount: Number(r.data?.fee) || 0, item: `POS fee: ${r.data?.type || r.title}`, category: "Bank charges" }]); toast("Charge and fee added to your ledger"); } },
    repairpaid: { label: "Collected", icon: "fa-circle-check", show: (r) => r.status !== "collected", run: async (r) => { const p = await ask("Collected & paid", [{ k: "a", label: "Amount received (₦)", v: r.amount || "" }, { k: "method", label: "Paid by", options: Slat.METHODS }]); if (!p) return;
      await ledger(r, [{ type: "sale", amount: p.a, item: `Repair: ${r.title}`, category: "Services", method: p.method }, { type: "expense", amount: Number(r.data?.parts) || 0, item: `Parts: ${r.title}`, category: "Stock / inventory" }], "collected"); toast("Done. Added to your ledger"); } },
    complete: { label: "Complete", icon: "fa-check", show: (r) => r.status !== "done", run: async (r) => { await api.m("records:patchData", { id: r._id, status: "done" }); toast("Task done"); } },
    advance: { label: "Move on", icon: "fa-arrow-right", show: (r) => r.status !== "done" && r.status !== "review", run: async (r, k) => { const s = M[k].statuses, i = s.findIndex((x) => x.k === (r.status || M[k].def)); await api.m("records:patchData", { id: r._id, status: s[Math.min(s.length - 1, i + 1)].k }); toast("Moved to " + s[Math.min(s.length - 1, i + 1)].label); } },
    open: { label: "Open", icon: "fa-book-open", run: (r, k) => { if (k === "notes") location.href = "doc.html?id=" + r._id; else openView(k, r, window.BZ_RELOAD); } },
    pin: { label: (r) => (r.data?.pinned ? "Unpin" : "Pin"), icon: "fa-thumbtack", run: async (r) => { await api.m("records:patchData", { id: r._id, data: { pinned: !r.data?.pinned } }); } },
    progress: { label: "Update progress", icon: "fa-chart-simple", run: async (r) => { const p = await ask(`Progress: ${r.title}`, [{ k: "c", label: "Progress so far" + (r.data?.unit ? " (" + r.data.unit + ")" : ""), v: r.data?.current ?? 0 }]); if (!p) return;
      await api.m("records:patchData", { id: r._id, data: { current: p.c } }); if (p.c >= (Number(r.data?.target) || Infinity)) toast("🎉 Goal reached!"); else toast("Progress saved"); } },
    addreceipts: { label: "Add receipts", icon: "fa-receipt", show: (r) => r.status !== "reimbursed", run: async (r) => {
      const rc = (await api.q("receipts:list")).filter((x) => x.kind !== "sale"), used = new Set((r.data?.items || []).map((l) => l.rid).filter(Boolean)), list = rc.filter((x) => !used.has(x._id));
      if (!list.length) return toast("No new receipts to add. Snap some in Receipts first.", "err");
      const pick = await new Promise((res) => { const md2 = modal(`<form class="p-6"><h3 class="text-xl font-extrabold pr-10">Add receipts to “${esc(r.title)}”</h3><div class="mt-4 space-y-2 max-h-[55vh] overflow-y-auto">${list.map((x) => `<label class="flex items-center gap-3 rounded-xl border border-line p-2.5 cursor-pointer hover:bg-paper"><input type="checkbox" value="${x._id}" class="w-4 h-4 accent-[#121212]"><img src="${esc(x.url)}" alt="" class="w-11 h-11 rounded-full object-cover"><span class="flex-1 min-w-0"><b class="block truncate text-sm">${esc(x.vendor || "Receipt")}</b><span class="text-xs text-muted">${date(x.date)}${x.category ? " · " + esc(x.category) : ""}</span></span><b class="bz-num text-sm">${x.amount ? money(x.amount) : "—"}</b></label>`).join("")}</div>
        <div class="flex justify-end gap-2 mt-5"><button type="button" class="bz-btn bz-btn-ghost" data-close>Cancel</button><button class="bz-btn bz-btn-primary">Add selected</button></div></form>`);
        md2.el.querySelector("form").onsubmit = (e) => { e.preventDefault(); const ids = [...md2.el.querySelectorAll("input:checked")].map((i) => i.value); md2.close(); res(ids); }; md2.el.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) res(null); }); });
      if (!pick || !pick.length) return;
      const items = [...(r.data?.items || []), ...list.filter((x) => pick.includes(x._id)).map((x) => ({ name: `${x.vendor || "Receipt"} (${date(x.date)})`, qty: 1, price: x.amount || 0, rid: x._id }))];
      const d2 = { ...r.data, items }; await api.m("records:patchData", { id: r._id, data: { items }, amount: M.reports.calc(d2) }); toast(`${pick.length} receipt${pick.length > 1 ? "s" : ""} added`); } },
    expledger: { label: "To ledger", icon: "fa-book", show: (r) => !(r.entryIds || []).length && (r.amount || 0) > 0, run: async (r) => { await ledger(r, [...(r.data?.items || []).map((l) => ({ type: "expense", amount: Number(l.price) || 0, item: l.name, category: "Other" })), { type: "expense", amount: (Number(r.data?.km) || 0) * (Number(r.data?.kmRate) || 0), item: `Mileage: ${r.data?.km || 0} km`, category: "Transport" }]); toast("Expenses added to your ledger"); } },
    reimbursed: { label: "Paid back", icon: "fa-hand-holding-dollar", show: (r) => r.status !== "reimbursed" && r.data?.reimbursable !== false, run: async (r) => { const p = await ask("Report paid back", [{ k: "a", label: "Amount received (₦)", v: r.amount || "" }, { k: "method", label: "Paid by", options: Slat.METHODS }]); if (!p) return;
      await ledger(r, [{ type: "sale", amount: p.a, item: `Reimbursement: ${r.title}`, category: "Other", method: p.method }], "reimbursed"); toast("Marked as paid back"); } },
    logtime: { label: "Log time", icon: "fa-clock", run: async (r) => { const p = await ask("Log time", [{ k: "h", label: "Hours worked", v: 1 }]); if (!p || !p.h) return; await api.m("records:patchData", { id: r._id, data: { time: [...(r.data?.time || []), { at: Date.now(), mins: Math.round(p.h * 60) }] } }); toast("Time logged"); } },
    bill: { label: "Invoice", icon: "fa-file-invoice", run: async (r) => { const mins = sum(r.data?.time || [], (t) => t.mins), billed = r.data?.billedMins || 0, open = mins - billed, rate = Number(r.data?.rate) || 0;
      const items = r.amount && !rate ? [{ name: r.title, qty: 1, price: r.amount }] : [{ name: `${r.title}: ${hrs(open)} of work`, qty: +(open / 60).toFixed(2), price: rate }];
      if (!items[0].price) return toast("Add an hourly rate or fixed price to this project first.", "err");
      await api.m("records:save", { module: "invoices", title: r.title, party: r.party, partyId: r.partyId, date: Date.now(), amount: sum(items, (l) => l.qty * l.price), status: "sent", data: { items, number: "INV-" + String(Date.now()).slice(-6), due: Date.now() + 14 * DAY } });
      await api.m("records:patchData", { id: r._id, data: { billedMins: mins } }); toast("Invoice created in Invoices"); } },
    stock: { label: "Stock", icon: "fa-plus-minus", run: async (r) => { const p = await ask(`Adjust stock: ${r.title}`, [{ k: "n", label: "Add (use minus to remove)", v: "" }]); if (!p) return; await api.m("records:patchData", { id: r._id, data: { qty: (Number(r.data?.qty) || 0) + p.n } }); toast("Stock updated"); } },
    sell: { label: "Sell", icon: "fa-cash-register", run: async (r) => { const p = await ask(`Sell ${r.title}`, [{ k: "q", label: "Quantity sold", v: 1 }, { k: "price", label: "Price each (₦)", v: r.amount || "" }, { k: "method", label: "Paid by", options: Slat.METHODS }]); if (!p || !p.q) return;
      await api.m("records:patchData", { id: r._id, data: { qty: (Number(r.data?.qty) || 0) - p.q } }); await ledger(r, [{ type: "sale", amount: p.q * p.price, item: `${r.title} × ${p.q}`, category: "Goods", method: p.method }]); toast("Sale recorded and stock reduced"); } },
    available: { label: (r) => (r.data?.available === false ? "Mark available" : "Sold out"), icon: "fa-toggle-on", run: async (r) => { await api.m("records:patchData", { id: r._id, data: { available: r.data?.available === false } }); } },
    special: { label: (r) => (r.data?.special ? "Not special" : "Make special"), icon: "fa-star", run: async (r) => { await api.m("records:patchData", { id: r._id, data: { special: !r.data?.special } }); } },
    present: { label: (r) => ((r.data?.att || []).includes(startOfDay()) ? "Present ✓" : "Mark present"), icon: "fa-user-check", run: async (r) => { const t = startOfDay(), a = r.data?.att || []; await api.m("records:patchData", { id: r._id, data: { att: a.includes(t) ? a.filter((x) => x !== t) : [...a, t] } }); } },
    fee: { label: "Fee paid", icon: "fa-money-bill", run: async (r) => { const owe = (r.amount || 0) - (Number(r.data?.paid) || 0); const p = await ask(`Fee payment: ${r.title}`, [{ k: "a", label: "Amount (₦)", v: owe > 0 ? owe : "" }, { k: "method", label: "Paid by", options: Slat.METHODS }]); if (!p || !p.a) return;
      await api.m("records:patchData", { id: r._id, data: { paid: (Number(r.data?.paid) || 0) + p.a } }); await ledger(r, [{ type: "sale", amount: p.a, item: `School fees · ${r.title}`, category: "Services", method: p.method }]); toast("Payment recorded"); } },
    tripledger: { label: "To ledger", icon: "fa-book", show: (r) => !(r.entryIds || []).length, run: async (r) => { await ledger(r, [{ type: "sale", amount: r.amount || 0, item: `Trip: ${r.title}`, category: "Services" }, { type: "expense", amount: Number(r.data?.fuel) || 0, item: `Fuel: ${r.title}`, category: "Fuel & generator" }]); toast("Added to your ledger"); } },
    farmledger: { label: "To ledger", icon: "fa-book", show: (r) => !(r.entryIds || []).length && r.amount, run: async (r) => { const sale = /sale/i.test(r.data?.activity || ""); await ledger(r, [{ type: sale ? "sale" : "expense", amount: r.amount, item: `${r.data?.activity || "Farm"}: ${r.title}`, category: sale ? "Goods" : "Stock / inventory" }]); toast("Added to your ledger"); } },
    commission: { label: "Closed", icon: "fa-handshake", show: (r) => r.status !== "closed", run: async (r) => { const c = (r.amount || 0) * (Number(r.data?.commission) || 0) / 100; const p = await ask("Deal closed", [{ k: "c", label: "Your commission (₦)", v: c || "" }]); if (!p) return; await ledger(r, [{ type: "sale", amount: p.c, item: `Commission: ${r.title}`, category: "Services" }], "closed"); toast("Commission added to your ledger"); } },
    dealpaid: { label: "Deal paid", icon: "fa-sack-dollar", show: (r) => r.amount && !r.data?.dealPaid, run: async (r) => { await api.m("records:patchData", { id: r._id, data: { dealPaid: true } }); await ledger(r, [{ type: "sale", amount: r.amount, item: `Brand deal: ${r.title}`, category: "Services" }]); toast("Added to your ledger"); } },
    eventpay: { label: "Payment", icon: "fa-money-bill", run: async (r) => { const owe = (r.amount || 0) - (Number(r.data?.received) || 0); const p = await ask(`Client payment: ${r.title}`, [{ k: "a", label: "Amount received (₦)", v: owe > 0 ? owe : "" }, { k: "method", label: "Paid by", options: Slat.METHODS }]); if (!p || !p.a) return;
      await api.m("records:patchData", { id: r._id, data: { received: (Number(r.data?.received) || 0) + p.a } }); await ledger(r, [{ type: "sale", amount: p.a, item: `Event: ${r.title}`, category: "Services", method: p.method }]); toast("Payment recorded"); } },
    jobpaid: { label: "Paid", icon: "fa-circle-check", show: (r) => r.status !== "paid", run: async (r) => { const p = await ask("Job paid", [{ k: "a", label: "Amount received (₦)", v: r.amount || "" }, { k: "method", label: "Paid by", options: Slat.METHODS }]); if (!p) return;
      await ledger(r, [{ type: "sale", amount: p.a, item: `Job: ${r.title}`, category: "Services", method: p.method }, { type: "expense", amount: Number(r.data?.materials) || 0, item: `Materials: ${r.title}`, category: "Stock / inventory" }], "paid"); toast("Paid. Added to your ledger"); } },
  };
  function shareLink(page) { const slug = BZ.me.linksSlug; const base = location.origin + location.pathname.replace(/app\/[^/]*$/, "");
    if (!slug) { toast("Set your public page name in Quick links first.", "err"); setTimeout(() => (location.href = "links.html"), 1200); return; }
    const url = `${base}${page}?u=${slug}`; navigator.clipboard?.writeText(url); toast("Link copied: " + url); }

  async function pdf(r, k) {
    if (!window.html2pdf) await new Promise((res, rej) => { const s = document.createElement("script"); s.src = "/vendor/html2pdf.bundle.min.js"; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    const b = (await api.q("business:get")) || {}, d = r.data || {}, items = [...(d.items || [])];
    if (k === "reports" && d.km) items.push({ name: `Mileage: ${d.km} km × ${money(Number(d.kmRate) || 0)}`, qty: 1, price: (Number(d.km) || 0) * (Number(d.kmRate) || 0) });
    const _x = 0, sub = sum(items, (l) => (l.qty || 1) * l.price), disc = Number(d.discount) || 0, tax = (Math.max(0, sub - disc) * (Number(d.taxRate) || 0)) / 100;
    const el = document.createElement("div"); el.style.cssText = "padding:36px;width:760px;font-family:'Plus Jakarta Sans',sans-serif;color:#0E0E10;background:#fff";
    el.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:flex-start"><div>${b.logoUrl ? `<img src="${b.logoUrl}" crossorigin="anonymous" style="width:56px;height:56px;border-radius:50%;object-fit:cover;margin-bottom:8px">` : ""}<div style="font-weight:800;font-size:20px">${esc(b.name || BZ.me.businessName)}</div><div style="font-size:12px;color:#62656F;line-height:1.6">${[b.address, b.phone, b.email].filter(Boolean).map(esc).join("<br>")}</div></div>
      <div style="text-align:right"><div style="font-weight:800;font-size:28px;color:#121212">${({ quotes: "Quote", reports: "Expense report" })[k] || "Invoice"}</div><div style="font-weight:700">${esc(d.number || "")}</div><div style="font-size:12px;color:#62656F">Date: ${date(r.date || r.createdAt)}${d.due ? "<br>Due: " + date(d.due) : ""}${d.valid ? "<br>Valid until: " + date(d.valid) : ""}</div></div></div>
      <div style="margin-top:28px;font-size:12px;color:#62656F">${({ quotes: "Prepared for", reports: "Submitted to" })[k] || "Bill to"}</div><div style="font-weight:700;font-size:15px">${esc(r.party || "")}</div><div style="font-size:13px;margin-top:2px">${esc(r.title)}</div>
      <table style="width:100%;border-collapse:collapse;margin-top:18px;font-size:13px"><tr style="border-bottom:2px solid #0E0E10;text-align:left;color:#62656F;font-size:11px"><th style="padding:8px 4px">Item</th><th style="text-align:right">Qty</th><th style="text-align:right">Price</th><th style="text-align:right">Amount</th></tr>
      ${items.map((l) => `<tr style="border-bottom:1px solid #EEE"><td style="padding:9px 4px">${esc(l.name)}</td><td style="text-align:right">${l.qty || 1}</td><td style="text-align:right">${money(l.price)}</td><td style="text-align:right">${money((l.qty || 1) * l.price)}</td></tr>`).join("")}</table>
      <div style="margin-left:auto;width:260px;margin-top:14px;font-size:13px"><div style="display:flex;justify-content:space-between;padding:3px 0"><span>Subtotal</span><span>${money(sub)}</span></div>${disc ? `<div style="display:flex;justify-content:space-between;padding:3px 0"><span>Discount</span><span>-${money(disc)}</span></div>` : ""}${tax ? `<div style="display:flex;justify-content:space-between;padding:3px 0"><span>VAT ${d.taxRate}%</span><span>${money(tax)}</span></div>` : ""}
      <div style="display:flex;justify-content:space-between;padding:8px 0;border-top:2px solid #0E0E10;margin-top:4px;font-weight:800;font-size:16px"><span>Total</span><span>${money(r.amount)}</span></div></div>
      ${b.bankName ? `<div style="margin-top:22px;padding:12px 14px;background:#F5F5F3;border-radius:10px;font-size:12px"><b>Pay to</b><br>${esc(b.bankName)} · ${esc(b.accountNumber || "")}<br>${esc(b.accountName || "")}</div>` : ""}
      ${d.notes ? `<div style="margin-top:16px;font-size:12px;color:#62656F;white-space:pre-wrap">${esc(d.notes)}</div>` : ""}`;
    const blob = await html2pdf().set({ margin: 8, image: { type: "jpeg", quality: .95 }, html2canvas: { scale: 2, useCORS: true }, jsPDF: { unit: "mm", format: "a4" } }).from(el).outputPdf("blob");
    BZ.download(blob, `${d.number || k}.pdf`);
  }

  // ---------------- views ----------------
  const TONE_HEX = { yellow: "#E4572E", blue: "#E4572E", red: "#E4572E", ink: "#0E0E10", "": "#D6D6CF" };
  const actKeys = (cfg, r) => (cfg.actions || []).filter((a) => ACTIONS[a] && (!ACTIONS[a].show || ACTIONS[a].show(r)));
  const aLabel = (a, r) => (typeof a.label === "function" ? a.label(r) : a.label);
  const aIcon = (a, r) => { const i = typeof a.icon === "function" ? a.icon(r) : a.icon; return i.startsWith("fa-brands") ? i : "fa-solid " + i; };

  function card(k, r, board) {
    if (k === "goals" && window.ModsDash && ModsDash.goalCard) return ModsDash.goalCard(r, { esc, money, date });
    const cfg = M[k], st = statusOf(cfg, r.status || cfg.def), img = r.imageUrls?.[0];
    const red = (cfg.overdue && cfg.overdue(r)) || (cfg.low && cfg.low(r));
    const keys = actKeys(cfg, r), first = keys[0], rest = keys.slice(1, 4);
    const meta = [r.party, ...((cfg.meta && cfg.meta(r)) || [])].filter(Boolean);
    const accent = red ? TONE_HEX.red : st ? TONE_HEX[st.tone] : "#E4572E";
    return `<article class="bz-rcard group" data-r="${r._id}" tabindex="0" style="--acc:${accent}">
      <div class="flex items-start gap-3">
        ${img ? `<img src="${esc(img)}" alt="" class="w-11 h-11 shrink-0 rounded-full object-cover ring-2 ring-white shadow">` : `<span class="w-11 h-11 shrink-0 rounded-full grid place-items-center ${red ? "bg-[#FDECEC] text-danger" : "bg-[color-mix(in_srgb,var(--acc)_14%,white)] text-ink"}"><i class="fa-solid ${cfg.icon}"></i></span>`}
        <div class="min-w-0 flex-1">
          <div class="flex items-start gap-2"><div class="font-extrabold leading-snug line-clamp-2 break-words flex-1 ${r.status === "done" && k === "tasks" ? "line-through text-muted" : ""}">${esc(r.title)}</div>${cfg.badge ? cfg.badge(r) : ""}</div>
          <div class="flex flex-wrap gap-1.5 mt-1.5">${red ? `<span class="bz-chip bz-chip-red">${cfg.low ? "Low stock" : "Overdue"}</span>` : ""}${!board && st ? `<span class="bz-chip ${tone[st.tone]}">${st.label}</span>` : ""}</div>
        </div>
        ${r.amount ? `<div class="text-right shrink-0"><div class="bz-figure text-[15px]">${moneyShort(r.amount)}</div></div>` : ""}
      </div>
      ${meta.length ? `<div class="flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-muted font-medium">${meta.map((x) => `<span class="inline-flex items-center gap-1.5"><i class="w-1 h-1 rounded-full bg-[#C9CAC4]"></i>${esc(x)}</span>`).join("")}</div>` : ""}
      ${cfg.preview ? cfg.preview(r) : ""}
      <div class="flex items-center gap-1.5 mt-auto pt-3 border-t border-[#F0F0EB]">
        ${first ? `<button class="bz-btn bz-btn-sm bz-btn-dark min-w-0" data-act="${first}"><i class="${aIcon(ACTIONS[first], r)}"></i><span class="truncate">${aLabel(ACTIONS[first], r)}</span></button>` : ""}
        <span class="flex-1"></span>
        ${rest.map((a) => `<button class="bz-icbtn" data-act="${a}" title="${esc(aLabel(ACTIONS[a], r))}" aria-label="${esc(aLabel(ACTIONS[a], r))}"><i class="${aIcon(ACTIONS[a], r)}"></i></button>`).join("")}
        <button class="bz-icbtn" data-edit title="Edit" aria-label="Edit"><i class="fa-solid fa-pen"></i></button>
      </div></article>`;
  }

  // ---------------- detail drawer ----------------
  function openView(k, r, onChange) {
    const cfg = M[k], d = r.data || {}, st = statusOf(cfg, r.status || cfg.def), red = (cfg.overdue && cfg.overdue(r)) || (cfg.low && cfg.low(r));
    document.querySelector(".bz-drawer-wrap")?.remove();
    const val = (f) => { const v = d[f.k]; if (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)) return null;
      if (f.type === "lines") return `<div class="rounded-xl border border-line overflow-hidden"><table class="w-full text-sm">${v.map((l) => `<tr class="border-b border-[#F0F0EB] last:border-0"><td class="px-3 py-2">${esc(l.name)}</td>${f.cols?.length === 2 ? "" : `<td class="px-3 py-2 text-right text-muted">${l.qty || 1} ×</td>`}<td class="px-3 py-2 text-right font-bold bz-num">${money((f.cols?.length === 2 ? 1 : l.qty || 1) * (l.price || 0))}</td></tr>`).join("")}</table></div>`;
      if (f.type === "checklist") return `<div class="space-y-1">${v.map((x, i) => `<label class="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-paper cursor-pointer"><input type="checkbox" data-ci="${i}" class="w-4 h-4 accent-[#121212]" ${x.done ? "checked" : ""}><span class="text-sm ${x.done ? "line-through text-muted" : ""}">${esc(x.text)}</span></label>`).join("")}</div>`;
      if (f.type === "measure") return `<div class="grid grid-cols-2 gap-2">${Object.entries(v).map(([a, b]) => `<div class="rounded-xl bg-paper px-3 py-2"><div class="text-[11px] font-bold text-muted">${esc(a)}</div><div class="font-extrabold">${esc(b)} <span class="text-xs text-muted font-semibold">${esc(d.unit || "")}</span></div></div>`).join("")}</div>`;
      if (f.type === "doc") return `<div class="text-[14.5px] leading-relaxed">${md(v)}</div>`;
      if (f.type === "code") return `<pre class="bz-code text-[12px] max-h-80 overflow-auto">${esc(v)}</pre>`;
      if (f.type === "toggle") return v ? `<span class="bz-chip bz-chip-blue"><i class="fa-solid fa-check"></i>Yes</span>` : `<span class="bz-chip">No</span>`;
      if (f.type === "date") return esc(date(v));
      if (f.type === "money") return `<b class="bz-num">${money(v)}</b>`;
      if (f.type === "tel") return `<a href="tel:${esc(v)}" class="text-blue font-bold">${esc(v)}</a>`;
      if (f.type === "textarea") return `<div class="whitespace-pre-wrap text-sm leading-relaxed">${esc(v)}</div>`;
      return esc(String(v)); };
    const wide = (f) => ["lines", "checklist", "measure", "doc", "code", "textarea"].includes(f.type);
    const fields = cfg.fields.filter((f) => f.k !== "unit" || k !== "measurements").map((f) => ({ f, h: val(f) })).filter((x) => x.h !== null);
    const keys = actKeys(cfg, r).filter((a) => a !== "open");
    const w = document.createElement("div"); w.className = "bz-drawer-wrap";
    w.innerHTML = `<aside class="bz-drawer" role="dialog" aria-label="${esc(r.title)}">
      <div class="bz-drawer-head" style="--acc:${red ? TONE_HEX.red : st ? TONE_HEX[st.tone] : "#E4572E"}">
        <div class="flex items-center justify-between"><span class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted"><i class="fa-solid ${cfg.icon}"></i>${esc(cfg.singular)}</span>
          <div class="flex gap-1"><button class="bz-icbtn" data-dedit title="Edit" aria-label="Edit"><i class="fa-solid fa-pen"></i></button><button class="bz-icbtn" data-dclose title="Close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div></div>
        <div class="flex items-start gap-4 mt-4">${r.imageUrls?.[0] ? `<img src="${esc(r.imageUrls[0])}" alt="" class="w-16 h-16 rounded-full object-cover ring-4 ring-white shadow">` : `<span class="w-16 h-16 shrink-0 rounded-full grid place-items-center text-2xl bg-white shadow-sm"><i class="fa-solid ${cfg.icon}"></i></span>`}
          <div class="min-w-0 flex-1"><h3 class="text-[1.35rem] font-extrabold leading-tight break-words">${esc(r.title)}</h3>
            <div class="flex flex-wrap gap-1.5 mt-2">${st ? `<span class="bz-chip ${tone[st.tone]}">${st.label}</span>` : ""}${red ? `<span class="bz-chip bz-chip-red">${cfg.low ? "Low stock" : "Overdue"}</span>` : ""}</div></div></div>
        ${r.amount ? `<div class="bz-figure text-[2rem] mt-5">${money(r.amount)}</div>` : ""}
        ${cfg.preview && k !== "notes" ? `<div class="mt-3">${cfg.preview(r)}</div>` : ""}
      </div>
      <div class="bz-drawer-body">
        <dl class="grid grid-cols-2 gap-x-4 gap-y-4">
          ${r.party ? `<div><dt class="bz-dt">${esc(cfg.party || "Client")}</dt><dd class="font-bold">${esc(r.party)}</dd></div>` : ""}
          ${r.date ? `<div><dt class="bz-dt">${esc(cfg.date?.label || "Date")}</dt><dd class="font-bold">${date(r.date)}${cfg.date?.time ? " · " + tm(r.date) : ""}</dd></div>` : ""}
          ${fields.map(({ f, h }) => `<div class="${wide(f) ? "col-span-2" : ""}"><dt class="bz-dt">${esc(f.label)}</dt><dd>${h}</dd></div>`).join("")}
          <div class="col-span-2 text-xs text-muted pt-2 border-t border-[#F0F0EB]">Added ${date(r.createdAt)}${r.updatedAt && r.updatedAt - r.createdAt > 60000 ? " · edited " + date(r.updatedAt) : ""}${(r.entryIds || []).length ? ` · <i class="fa-solid fa-book text-blue"></i> in your ledger` : ""}</div>
        </dl>
        ${(r.imageUrls || []).length > 1 ? `<div class="flex flex-wrap gap-3 mt-5">${r.imageUrls.map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="" class="w-20 h-20 rounded-full object-cover ring-2 ring-line"></a>`).join("")}</div>` : ""}
      </div>
      <div class="bz-drawer-foot">${keys.map((a, i) => `<button class="bz-btn bz-btn-sm ${i === 0 ? "bz-btn-primary" : "bz-btn-ghost"}" data-dact="${a}"><i class="${aIcon(ACTIONS[a], r)}"></i>${aLabel(ACTIONS[a], r)}</button>`).join("")}</div>
    </aside>`;
    document.body.appendChild(w); requestAnimationFrame(() => w.classList.add("open"));
    const close = () => { w.classList.remove("open"); setTimeout(() => w.remove(), 250); document.removeEventListener("keydown", esck); };
    const esck = (e) => { if (e.key === "Escape" && !document.querySelector(".bz-modal-wrap")) close(); }; document.addEventListener("keydown", esck);
    const refresh = async () => { if (onChange) await onChange(); };
    w.addEventListener("click", async (e) => {
      if (e.target === w || e.target.closest("[data-dclose]")) return close();
      if (e.target.closest("[data-dedit]")) { close(); return form(k, r, refresh); }
      const a = e.target.closest("[data-dact]"); if (a) { try { a.disabled = true; await ACTIONS[a.dataset.dact].run(r, k); close(); await refresh(); } catch (err) { toast(err.message, "err"); a.disabled = false; } }
    });
    w.querySelectorAll("[data-ci]").forEach((c) => (c.onchange = async () => { const list = [...(d.checklist || [])]; list[+c.dataset.ci] = { ...list[+c.dataset.ci], done: c.checked }; d.checklist = list; c.nextElementSibling.classList.toggle("line-through", c.checked); c.nextElementSibling.classList.toggle("text-muted", c.checked);
      try { await api.m("records:patchData", { id: r._id, data: { checklist: list } }); refresh(); } catch (err) { toast(err.message, "err"); } }));
  }

  async function page(k, root) {
    const cfg = M[k], $ = (id) => document.getElementById(id);
    if (k === "notes") { location.replace("docs.html" + (new URLSearchParams(location.search).get("open") ? "" : "")); return; }
    if (!cfg || cfg.page) { location.href = "dashboard.html"; return; }
    document.title = cfg.label + " · Deckly"; (document.querySelector("header h1") || {}).textContent = cfg.label;
    document.querySelectorAll(".bz-nav a").forEach((a) => a.classList.toggle("is-active", a.getAttribute("href")?.endsWith("m.html?k=" + k)));
    const VIEWS = [...new Set([...cfg.views, "cards"])].filter((v) => v !== "board" || cfg.statuses);
    const pv = new URLSearchParams(location.search).get("v");
    let view = VIEWS.includes(pv) ? pv : (localStorage.getItem("bz_view_" + k) || VIEWS[0]); if (!VIEWS.includes(view)) view = VIEWS[0];
    root.innerHTML = `<div class="tl-ph flex flex-wrap items-end justify-between gap-4"><div class="flex items-center gap-3.5"><span class="w-12 h-12 shrink-0 rounded-full bg-ink text-yellow grid place-items-center text-[17px] shadow-[0_10px_20px_-10px_rgba(21,23,31,.6)]"><i class="fa-solid ${cfg.icon}"></i></span><div><h2 class="text-2xl font-extrabold tracking-tight">${cfg.label}</h2><p class="text-muted max-w-xl">${cfg.desc}</p></div></div>
      <div class="flex gap-2">${cfg.public ? `<button id="pub" class="bz-btn bz-btn-ghost"><i class="fa-solid fa-share-nodes"></i><span class="hidden sm:inline">${cfg.public.label}</span></button>` : ""}<button id="add" class="bz-btn bz-btn-primary"><i class="fa-solid fa-plus"></i>New ${cfg.singular}</button></div></div>
      <div id="stats" class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5"></div><div id="dash"></div>
      <div class="flex flex-wrap items-center gap-2 mt-5 pb-3 border-b border-[#ECEDF1]"><div class="tl-views" id="views">${VIEWS.map((v) => `<button data-v="${v}" class="${v === view ? "on" : ""}"><i class="fa-solid ${{ list: "fa-list", board: "fa-table-columns", calendar: "fa-calendar", cards: "fa-grip" }[v]}"></i>${{ list: "List", board: "Board", calendar: "Calendar", cards: "Cards" }[v]}</button>`).join("")}</div>
        ${cfg.statuses ? `<select id="fst" class="bz-input !w-auto" aria-label="Filter by status"><option value="">All statuses</option>${cfg.statuses.map((s) => `<option value="${s.k}">${s.label}</option>`).join("")}</select>` : ""}
        <input id="q" class="bz-input sm:!w-64 sm:ml-auto" placeholder="Search" aria-label="Search"></div>
      <div id="body" class="mt-4"></div>`;
    let rows = [], weekStart = startOfDay() - ((new Date().getDay() + 6) % 7) * DAY;
    const load = async () => { rows = await api.q("records:list", { module: k }); render(); };
    window.BZ_RELOAD = load;
    $("add").onclick = () => form(k, {}, load);
    if ($("pub")) $("pub").onclick = () => { const slug = BZ.me.linksSlug; if (!slug) return shareLink(cfg.public.page); window.open(`../${cfg.public.page}?u=${slug}`, "_blank"); };
    $("views") && ($("views").onclick = (e) => { const b = e.target.closest("[data-v]"); if (!b) return; view = b.dataset.v; try { localStorage.setItem("bz_view_" + k, view); } catch {} $("views").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); render(); });
    $("q").oninput = render; $("fst") && ($("fst").onchange = render);
    function stats() {
      // the number bar (same design as the Ledger): full amounts with kobo and a weekly trend line
      if (window.TLKpi) {
        const K = window.TLKpi, W = 8, now = Date.now(), wk = 7 * 864e5, when = (r) => r.date || r.createdAt || now;
        const weeks = (pred, val = () => 1) => { const b = Array(W).fill(0); rows.forEach((r) => { if (!pred(r)) return; const i = W - 1 - Math.floor((now - when(r)) / wk); if (i >= 0 && i < W) b[i] += val(r); }); return b; };
        const cap = (t) => String(t || "").replace(/^\s*([a-z])/, (m, c) => m.replace(c, c.toUpperCase()));
        const m0 = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(), newN = rows.filter((r) => (r.createdAt || 0) >= m0).length;
        const w = cfg.widget ? cfg.widget(rows) : null, total = sum(rows, (r) => r.amount), money = !!(cfg.amount || cfg.calc);
        const open = cfg.statuses ? rows.filter((r) => !["paid", "done", "draft", "cancelled", "delivered", "accepted"].includes(r.status)) : rows;
        const items = [{ label: cfg.label || "Total", value: String(rows.length), money: false, chip: newN ? `+${newN} this month` : "", tone: newN ? "" : "g", spark: weeks(() => true), color: "#121212" }];
        if (w) { const isMoney = money && /unpaid|owing|kept|value/i.test(w.statLabel || "");
          items.push(isMoney ? { label: cap(w.statLabel), value: sum(open, (r) => (r.amount || 0) - (Number(r.data?.paid) || 0)), chip: `${open.length} open`, tone: "g", spark: weeks((r) => open.includes(r), (r) => r.amount || 0), color: "#141416" }
            : { label: cap(w.statLabel), value: String(w.stat), money: false, spark: weeks(() => true), color: "#141416" }); }
        if (money) items.push({ label: "Value", value: total, chip: rows.length ? "avg " + moneyShort(total / rows.length) : "", spark: weeks(() => true, (r) => r.amount || 0), color: "#121212" });
        const last = cfg.overdue ? ["Overdue", (r) => cfg.overdue(r)] : cfg.low ? ["Low stock", (r) => cfg.low(r)] : cfg.statuses ? [cfg.statuses[cfg.statuses.length - 1].label, (r) => r.status === cfg.statuses[cfg.statuses.length - 1].k] : ["Added this month", (r) => (r.createdAt || 0) >= m0];
        const ln = rows.filter(last[1]).length;
        items.push({ label: last[0], value: String(ln), money: false, chip: ln && /overdue|low/i.test(last[0]) ? "Needs attention" : "", tone: "", spark: weeks(last[1]), color: "#9A9BA3" });
        const el = $("stats"); el.className = "mt-6"; el.innerHTML = K.bar(items.slice(0, 4));
        return;
      }
      const box = (l, v) => `<div class="tl-stat"><div class="bz-label-xs">${l}</div><div class="bz-figure text-[1.25rem] mt-1">${v}</div></div>`;
      const w = cfg.widget ? cfg.widget(rows) : null, total = sum(rows, (r) => r.amount);
      $("stats").innerHTML = box("Total", rows.length) + (w ? box(w.statLabel, w.stat) : "") + (cfg.amount || cfg.calc ? box("Value", moneyShort(total)) : "") +
        (cfg.overdue ? box("Overdue", rows.filter((r) => cfg.overdue(r)).length) : cfg.low ? box("Low stock", rows.filter((r) => cfg.low(r)).length) : cfg.statuses ? box(cfg.statuses[cfg.statuses.length - 1].label, rows.filter((r) => r.status === cfg.statuses[cfg.statuses.length - 1].k).length) : box("Added this month", rows.filter((r) => r.createdAt >= new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime()).length));
    }
    function filtered() { const q = $("q").value.toLowerCase(), s = $("fst")?.value; const out = rows.filter((r) => (!s || r.status === s) && (!q || [r.title, r.party, JSON.stringify(r.data || {})].join(" ").toLowerCase().includes(q))); return cfg.sort ? out.sort(cfg.sort) : out; }
    const collapsedG = new Set();
    function table(list) {
      const isTask = k === "tasks", hasDone = cfg.statuses?.some((s) => s.k === "done");
      const cols = [cfg.party && ["party", cfg.party.split(" (")[0]], isTask && ["prio", "Priority"], cfg.date && ["date", cfg.date.label], (cfg.amount || cfg.calc) && ["amount", "Amount"], !cfg.statuses && cfg.meta && ["meta", "Details"]].filter(Boolean);
      const cell = (r, c) => { if (c === "party") return r.party ? `<span class="inline-flex items-center gap-2"><span class="w-6 h-6 rounded-full bg-blue-soft text-blue grid place-items-center text-[10px] font-extrabold">${esc(r.party[0].toUpperCase())}</span><span class="truncate">${esc(r.party)}</span></span>` : '<span class="text-[#C4C6CD]">—</span>';
        if (c === "prio") { const p = r.data?.priority || "Normal"; return `<span class="bz-prio bz-prio-${p.toLowerCase()} ${p === "Normal" ? "!bg-transparent !text-muted" : ""}"><i class="fa-solid fa-flag"></i>${p}</span>`; }
        if (c === "date") { if (!r.date) return '<span class="text-[#C4C6CD]">—</span>'; const late = cfg.overdue && cfg.overdue(r); return `<span class="${late ? "text-danger font-bold" : ""}">${date(r.date)}${cfg.date.time && (new Date(r.date).getHours() || new Date(r.date).getMinutes()) ? " · " + tm(r.date) : ""}</span>`; }
        if (c === "amount") return r.amount ? `<b class="bz-num">${money(r.amount)}</b>` : '<span class="text-[#C4C6CD]">—</span>';
        if (c === "meta") return `<span class="text-muted truncate">${((cfg.meta && cfg.meta(r)) || []).filter(Boolean).map(esc).join(" · ")}</span>`; return ""; };
      const row = (r) => { const keys = actKeys(cfg, r), done = hasDone && r.status === "done", red = (cfg.overdue && cfg.overdue(r)) || (cfg.low && cfg.low(r));
        return `<tr data-r="${r._id}" class="${done ? "is-done" : ""}"><td class="tl-tname"><span class="flex items-center gap-3 min-w-0">${isTask ? `<button class="bz-tcheck ${done ? "!bg-blue !border-blue !text-white" : ""}" data-act="${done ? "" : "complete"}" aria-label="Complete"><i class="fa-solid fa-check"></i></button>` : `<span class="w-7 h-7 shrink-0 rounded-lg grid place-items-center text-[11px] ${red ? "bg-[#FDECEC] text-danger" : "bg-paper"}"><i class="fa-solid ${cfg.icon}"></i></span>`}
          <span class="min-w-0"><span class="block font-semibold truncate ${done ? "line-through text-muted" : ""}">${esc(r.title)}</span>${cfg.preview && isTask && (r.data?.checklist || []).length ? `<span class="block text-[11px] text-muted">${(r.data.checklist || []).filter((x) => x.done).length}/${r.data.checklist.length} subtasks</span>` : ""}</span>
          ${red ? `<span class="bz-chip bz-chip-red !text-[10px] shrink-0">${cfg.low ? "Low" : "Late"}</span>` : ""}</span></td>
          ${cols.map(([c]) => `<td>${cell(r, c)}</td>`).join("")}
          <td class="tl-tact">${keys[0] && !(isTask && keys[0] === "complete") ? `<button class="bz-icbtn !w-8 !h-8" data-act="${keys[0]}" title="${esc(aLabel(ACTIONS[keys[0]], r))}" aria-label="${esc(aLabel(ACTIONS[keys[0]], r))}"><i class="${aIcon(ACTIONS[keys[0]], r)}"></i></button>` : ""}<button class="bz-icbtn !w-8 !h-8" data-edit title="Edit" aria-label="Edit"><i class="fa-solid fa-pen"></i></button></td></tr>`; };
      const head = `<tr><th class="tl-tname">Name</th>${cols.map(([, l]) => `<th>${esc(l)}</th>`).join("")}<th class="tl-tact"></th></tr>`;
      const addRow = (st) => `<tr class="tl-addrow"><td colspan="${cols.length + 2}"><form data-qadd="${st || ""}" class="flex items-center gap-3"><i class="fa-solid fa-plus text-muted text-xs w-7 text-center"></i><input class="flex-1 bg-transparent outline-none py-1 text-sm" placeholder="Add ${cfg.singular}${st ? "" : ""}… press Enter" aria-label="Add ${cfg.singular}"></form></td></tr>`;
      if (!cfg.statuses) return `<div class="tl-table"><table><thead>${head}</thead><tbody>${list.map(row).join("")}${addRow("")}</tbody></table></div>`;
      return cfg.statuses.map((s) => { const g = list.filter((r) => (r.status || cfg.def || cfg.statuses[0].k) === s.k), shut = collapsedG.has(s.k);
        return `<div class="tl-group"><button class="tl-ghead" data-gtoggle="${s.k}"><i class="fa-solid fa-chevron-${shut ? "right" : "down"} text-[10px] text-muted w-3"></i><span class="tl-gpill tl-gp-${s.tone || "none"}">${esc(s.label)}</span><span class="text-xs font-bold text-muted">${g.length}</span></button>
          ${shut ? "" : `<div class="tl-table"><table><thead>${head}</thead><tbody>${g.map(row).join("")}${addRow(s.k)}</tbody></table></div>`}</div>`; }).join("");
    }
    function render() {
      stats(); try { window.ModsDash && ModsDash.render({ cfg, k, rows, root: $("dash"), esc, money, moneyShort, date, open: (r) => openView(k, r, load) }); } catch (e) { console.error(e); } const list = filtered(), B = $("body");
      if (!rows.length && window.ModsDash) { B.innerHTML = ""; return; }
      if (!rows.length) { B.innerHTML = `<div class="bz-card">${BZ.empty(cfg.icon, `No ${cfg.label.toLowerCase()} yet`, cfg.desc, `<button class="bz-btn bz-btn-primary" onclick="document.getElementById('add').click()">New ${cfg.singular}</button>`)}</div>`; return; }
      if (view === "board" && cfg.statuses) { B.innerHTML = `<div class="grid gap-4 md:grid-cols-2 ${cfg.statuses.length >= 4 ? "2xl:grid-cols-4" : "xl:grid-cols-3"}">${cfg.statuses.map((s) => { const col = list.filter((r) => (r.status || cfg.def || cfg.statuses[0].k) === s.k);
        return `<div><div class="flex items-center gap-2 mb-3"><span class="w-2.5 h-2.5 rounded-full ${s.tone === "blue" ? "bg-blue" : s.tone === "yellow" ? "bg-yellow" : s.tone === "red" ? "bg-danger" : "bg-ink"}"></span><b>${s.label}</b><span class="bz-chip">${col.length}</span></div><div class="space-y-3">${col.map((r) => card(k, r, true)).join("") || '<div class="rounded-2xl border-2 border-dashed border-line p-5 text-center text-sm text-muted">Empty</div>'}</div></div>`; }).join("")}</div>`; }
      else if (view === "calendar") { const days = [...Array(7)].map((_, i) => weekStart + i * DAY);
        B.innerHTML = `<div class="flex items-center gap-2 mb-3"><button class="bz-btn bz-btn-ghost bz-btn-sm" id="wp" aria-label="Previous week"><i class="fa-solid fa-chevron-left"></i></button><b>${date(days[0])} – ${date(days[6])}</b><button class="bz-btn bz-btn-ghost bz-btn-sm" id="wn" aria-label="Next week"><i class="fa-solid fa-chevron-right"></i></button><button class="bz-btn bz-btn-ghost bz-btn-sm" id="wt">This week</button></div>
          <div class="grid md:grid-cols-7 gap-2">${days.map((d) => { const its = list.filter((r) => r.date >= d && r.date < d + DAY).sort((a, b) => a.date - b.date), today = d === startOfDay();
            return `<div class="bz-card p-3 min-h-[140px] ${today ? "!border-blue" : ""}"><div class="flex items-center gap-2"><span class="w-8 h-8 rounded-full grid place-items-center text-sm font-extrabold ${today ? "bg-blue text-white" : "bg-paper"}">${new Date(d).getDate()}</span><span class="text-xs font-bold text-muted">${new Date(d).toLocaleDateString("en-GB", { weekday: "short" })}</span></div>
              <div class="space-y-1.5 mt-2">${its.map((r) => `<button data-r="${r._id}" class="w-full text-left rounded-lg px-2 py-1.5 text-xs ${r.status === "done" || r.status === "posted" ? "bg-blue-soft text-blue-deep" : "bg-yellow-soft"}"><b>${tm(r.date)}</b> ${esc(r.title)}</button>`).join("")}</div></div>`; }).join("")}</div>`;
        $("wp").onclick = () => { weekStart -= 7 * DAY; render(); }; $("wn").onclick = () => { weekStart += 7 * DAY; render(); }; $("wt").onclick = () => { weekStart = startOfDay() - ((new Date().getDay() + 6) % 7) * DAY; render(); }; }
      else if (view === "list") B.innerHTML = list.length || cfg.statuses ? table(list) : `<div class="bz-card p-6 text-muted">Nothing matches.</div>`;
      else B.innerHTML = list.length ? `<div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">${list.map((r) => card(k, r)).join("")}</div>` : `<div class="bz-card p-6 text-muted">Nothing matches.</div>`;
      B.querySelectorAll("[data-qadd]").forEach((f) => (f.onsubmit = async (e) => { e.preventDefault(); const inp = f.querySelector("input"), t = inp.value.trim(); if (!t) return; inp.value = "";
        try { await api.m("records:save", { module: k, title: t, status: f.dataset.qadd || undefined, data: k === "tasks" ? { priority: "Normal" } : {} }); toast(cfg.singular[0].toUpperCase() + cfg.singular.slice(1) + " added"); load(); } catch (err) { toast(err.message, "err"); } }));
      B.querySelectorAll(".bz-rcard").forEach((c) => c.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target === c) openView(k, rows.find((x) => x._id === c.dataset.r), load); }));
    }
    $("body").addEventListener("click", async (e) => {
      const gt = e.target.closest("[data-gtoggle]"); if (gt) { const s = gt.dataset.gtoggle; collapsedG.has(s) ? collapsedG.delete(s) : collapsedG.add(s); return render(); }
      const host = e.target.closest("[data-r]"); if (!host) return; const r = rows.find((x) => x._id === host.dataset.r); if (!r) return;
      if (e.target.closest("[data-edit]")) return form(k, r, load);
      const a = e.target.closest("[data-act]"); if (a && !a.dataset.act) return; if (!a) { if (!e.target.closest("a,button,input") || host.tagName === "BUTTON") openView(k, r, load); return; }
      try { a.disabled = true; await ACTIONS[a.dataset.act].run(r, k); await load(); } catch (err) { toast(err.message, "err"); } finally { a.disabled = false; }
    });
    await load();
    const op = new URLSearchParams(location.search).get("open"); if (op) { const r = rows.find((x) => x._id === op); if (r) openView(k, r, load); }
    if (new URLSearchParams(location.search).get("new") === "1") { history.replaceState(null, "", location.pathname + "?k=" + k); form(k, {}, load); }
  }

  return { CORE, md, view: openView, CATS, PROFESSIONS, M, myModules, jobModules, myExtras, prof, href, form, page, card, ACTIONS, startOfDay };
})();

from base import *

def chk(t, done=False):
    return f'<div class="flex items-center gap-2.5 text-[13px] font-semibold {"text-muted line-through" if done else ""}"><span class="w-[18px] h-[18px] rounded-md grid place-items-center text-[9px] {"bg-blue text-white" if done else "border-2 border-[#D6D6CF]"}">{"<i class=\'fa-solid fa-check\'></i>" if done else ""}</span>{t}</div>'

# ---------- product tour panels (pure HTML mockups) ----------
TOUR = {
 "tasks": ("fa-list-check", "Tasks & projects", "Plan every job on a board, list or calendar. Priorities, checklists, due dates and time tracking, right beside your money.",
   ["Boards, lists and a calendar for every job", "Checklists, priorities and due-date reminders", "Timers and timesheets that turn into invoices"],
   '''<div class="grid grid-cols-3 gap-3 text-left">''' + ''.join(f'''<div><div class="flex items-center gap-2 mb-2.5"><span class="w-2 h-2 rounded-full {c}"></span><b class="text-[13px]">{h}</b><span class="text-[11px] font-bold text-muted bg-paper rounded-full px-1.5">{len(items)}</span></div>''' + ''.join(f'''<div class="bg-white border border-line rounded-xl p-3 mb-2 shadow-[0_6px_16px_-14px_rgba(21,23,31,.5)]"><div class="text-[13px] font-bold leading-snug">{t}</div><div class="flex items-center gap-2 mt-2">{f'<span class="bz-prio bz-prio-{p.lower()}"><i class="fa-solid fa-flag"></i>{p}</span>' if p else ""}<span class="text-[11px] text-muted font-semibold ml-auto">{d}</span></div>{f'<div class="h-1.5 rounded-full bg-paper mt-2.5 overflow-hidden"><div class="h-full bg-blue rounded-full" style="width:{pr}%"></div></div>' if pr else ""}</div>''' for t,p,d,pr in items) + '</div>' for h,c,items in [
     ("To do","bg-[#C9CAC4]",[("Quote for Ada Bakes","High","Tue",0),("Order fabric","","Wed",0)]),
     ("In progress","bg-yellow",[("Wedding outfits × 6","Urgent","Today",66),("Shop API v2","","Fri",40)]),
     ("Done","bg-blue",[("Send invoice INV-042","","Mon",100)])]) + '</div>'),
 "expenses": ("fa-file-invoice-dollar", "Expenses & receipts", "Snap a receipt and Tallyo reads it. Group expenses and mileage into reports, export a PDF and track it until you're paid back.",
   ["Receipt photos read automatically", "Expense reports with mileage and PDF export", "Spending by category, every month"],
   '''<div class="grid md:grid-cols-[1fr_1.1fr] gap-4 text-left items-start">
     <div class="space-y-2.5">''' + ''.join(f'''<div class="bg-white border border-line rounded-2xl p-3 flex items-center gap-3"><span class="w-11 h-11 rounded-full grid place-items-center {bg}"><i class="fa-solid {i}"></i></span><div class="min-w-0 flex-1"><div class="text-[13px] font-bold truncate">{v}</div><div class="text-[11px] text-muted">{c}</div></div><b class="text-[13px] bz-num">{a}</b></div>''' for i,bg,v,c,a in [("fa-gas-pump","bg-paper text-ink","Total Energies","Fuel · today","₦18,500"),("fa-plane","bg-paper text-ink","Air Peace","Travel · Mon","₦96,000"),("fa-utensils","bg-paper","Kilimanjaro","Meals · Mon","₦7,400")]) + '''</div>
     <div class="bg-white border border-line rounded-2xl p-4"><div class="flex justify-between items-center"><b>Abuja client trip</b><span class="bz-chip bz-chip-yellow">Submitted</span></div>
       <div class="text-[11px] text-muted mt-0.5">To: Nexbyte Ltd · 4 expenses · 42 km</div>
       <div class="mt-3 space-y-1.5 text-[13px]">''' + ''.join(f'<div class="flex justify-between"><span class="text-muted">{a}</span><b class="bz-num">{b}</b></div>' for a,b in [("Flight","₦96,000"),("Hotel · 2 nights","₦70,000"),("Fuel","₦18,500"),("Mileage · 42 km","₦6,300")]) + '''</div>
       <div class="flex justify-between font-extrabold mt-3 pt-3 border-t border-line"><span>Total</span><span class="bz-num">₦190,800</span></div>
       <div class="flex gap-2 mt-3"><span class="bz-btn bz-btn-sm bz-btn-dark"><i class="fa-solid fa-download"></i>PDF</span><span class="bz-btn bz-btn-sm bz-btn-ghost"><i class="fa-solid fa-hand-holding-dollar"></i>Paid back</span></div></div></div>'''),
 "invoices": ("fa-file-invoice", "Invoices & clients", "Quotes, invoices and payments for every client. Send on WhatsApp, mark paid, and it lands in your books automatically.",
   ["Beautiful PDF invoices with your logo and bank details", "Quotes that become invoices in one tap", "Know exactly who owes you, and how much"],
   '''<div class="grid md:grid-cols-[1.1fr_1fr] gap-4 text-left items-start">
     <div class="bg-white rounded-2xl border border-line p-5 text-[12px] shadow-[0_20px_40px_-30px_rgba(21,23,31,.6)]"><div class="flex justify-between items-start"><div><span class="w-10 h-10 rounded-full bg-ink text-yellow grid place-items-center font-extrabold">N</span><div class="font-extrabold text-[14px] mt-2">Nexbyte Studio</div><div class="text-muted">hello@nexbyte.studio</div></div><div class="text-right"><div class="text-blue font-extrabold text-xl">Invoice</div><b>INV-0042</b><div class="text-muted">Due 18 Oct</div></div></div>
       <div class="mt-4 space-y-2">''' + ''.join(f'<div class="flex justify-between border-b border-[#F0F0EB] pb-2"><span>{a}</span><b class="bz-num">{b}</b></div>' for a,b in [("Website design","₦250,000"),("Development","₦150,000"),("Hosting, 1 year","₦50,000")]) + '''</div>
       <div class="flex justify-between font-extrabold text-[15px] mt-3"><span>Total</span><span class="bz-num">₦450,000</span></div></div>
     <div class="space-y-2.5">''' + ''.join(f'''<div class="bg-white border border-line rounded-2xl p-3 flex items-center gap-3"><span class="w-10 h-10 rounded-full bg-blue-soft text-blue grid place-items-center font-extrabold">{n[0]}</span><div class="flex-1 min-w-0"><div class="text-[13px] font-bold">{n}</div><div class="text-[11px] {"text-danger font-bold" if late else "text-muted"}">{s}</div></div><b class="text-[13px] bz-num">{a}</b></div>''' for n,s,a,late in [("Ada Bakes","Paid · Mon","₦85,000",False),("Kings College","Due Fri","₦1.2M",False),("Lagos Eats","Overdue 3 days","₦210,000",True)]) + '''</div></div>'''),
 "money": ("fa-chart-line", "Money & insights", "Every sale and expense in one ledger. Tallyo works out your profit, who owes you and where your money goes, then answers your questions.",
   ["Profit, cash flow and spending at a glance", "Plain-language insights from your own records", "Ask “who owes me?” and get the answer instantly"],
   '''<div class="grid md:grid-cols-[1.3fr_1fr] gap-4 text-left items-stretch">
     <div class="bg-white border border-line rounded-2xl p-4"><div class="flex justify-between"><div><div class="bz-label-xs">Profit this month</div><div class="text-2xl font-extrabold tracking-tight mt-1">₦872,000</div></div><span class="bz-chip bz-chip-blue h-fit"><i class="fa-solid fa-arrow-up"></i>18%</span></div>
       <div class="flex items-end gap-1.5 h-28 mt-4">''' + ''.join(f'<i class="flex-1 rounded-t-md {"bg-blue" if i>7 else "bg-blue-soft"}" style="height:{h}%"></i>' for i,h in enumerate([35,48,40,58,52,66,60,74,70,86,80,96])) + '''</div></div>
     <div class="space-y-2.5"><div class="bz-msg me !text-[13px]">Where is my money going?</div><div class="bz-msg ai !text-[13px]">You spent ₦412,000 this month. Stock is 53% of it; fuel is up 24% on last month.</div>
       <div class="bg-white border border-line rounded-2xl p-3 text-[13px] flex gap-3 items-start"><span class="w-9 h-9 rounded-full bg-paper text-ink grid place-items-center shrink-0"><i class="fa-solid fa-lightbulb"></i></span><span>You keep <b>₦68 of every ₦100</b> you sell, after expenses.</span></div></div></div>'''),
 "files": ("fa-folder-open", "Docs, notes & files", "Write notes, plans and how-tos with headings and checklists. Keep every file in folders, attached to the project it belongs to.",
   ["Notes and docs with headings, lists and checkboxes", "Folders, uploads and drag and drop", "Spreadsheets with formulas, plus Excel analysis"],
   '''<div class="grid md:grid-cols-[1fr_1.2fr] gap-4 text-left items-start">
     <div class="grid grid-cols-3 gap-2.5">''' + ''.join(f'<div class="bg-white border border-line rounded-2xl p-3 text-center"><span class="w-12 h-12 mx-auto rounded-full grid place-items-center {c}"><i class="fa-solid {i}"></i></span><div class="text-[11px] font-bold mt-2 truncate">{n}</div></div>' for i,c,n in [("fa-folder","bg-yellow text-ink","Designs"),("fa-folder","bg-yellow text-ink","Contracts"),("fa-file-pdf","bg-[#FDECEC] text-danger","brief.pdf"),("fa-file-code","bg-ink text-yellow","app.js"),("fa-file-excel","bg-paper text-ink","budget.xlsx"),("fa-image","bg-paper text-ink","logo.png")]) + '''</div>
     <div class="bg-white border border-line rounded-2xl p-4"><div class="flex items-center gap-2 text-[11px] font-bold text-muted"><i class="fa-solid fa-thumbtack text-yellow-deep"></i>Pinned · Clients</div><div class="text-lg font-extrabold mt-1">Kick-off: Kings College portal</div>
       <div class="text-[13px] text-muted mt-2 leading-relaxed">Goals: parents check results online, fees tracked per term.</div><div class="mt-3 space-y-1.5">''' + chk("Send proposal", True) + chk("Agree payment schedule", True) + chk("Share first design") + '''</div></div></div>'''),
}

# ---------- jobs for switcher ----------
JOBS = [("trader","Trader","fa-store"),("tailor","Tailor","fa-shirt"),("programmer","Developer","fa-code"),("salon","Salon","fa-scissors"),("lawyer","Lawyer","fa-scale-balanced"),("tutor","Tutor","fa-chalkboard-user"),("shortlet","Shortlet","fa-bed"),("transport","Driver","fa-truck")]

MOCK = r'''<div class="rounded-[16px] bg-[#F2F3F7] overflow-hidden">
        <div class="flex items-center gap-2 px-3 h-10"><span class="flex gap-1.5"><i class="w-2.5 h-2.5 rounded-full bg-[#FF6159]"></i><i class="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]"></i><i class="w-2.5 h-2.5 rounded-full bg-[#28C840]"></i></span>
          <span class="ml-3 inline-flex items-center gap-1.5 bg-white border border-line rounded-lg px-2 py-1 text-[11px] font-extrabold"><span class="w-4 h-4 rounded bg-blue text-white grid place-items-center text-[8px]">N</span>Nexbyte Studio</span>
          <span class="mx-auto hidden sm:flex items-center gap-2 bg-white border border-line rounded-lg pl-2 pr-1 py-1 text-[11px] text-muted w-[260px]"><i class="fa-solid fa-magnifying-glass text-[9px]"></i>Search<span class="ml-auto bg-paper rounded px-1.5 py-0.5 font-bold text-ink">Create</span></span></div>
        <div class="flex gap-1.5 px-1.5 pb-1.5 h-[360px] md:h-[440px]">
          <div class="w-[58px] rounded-xl bg-[#0E1117] py-2 hidden sm:block"><div class="flex flex-col items-center gap-1 py-1.5"><span class="w-8 h-8 rounded-[9px] grid place-items-center text-[12px] bg-blue text-white"><i class="fa-solid fa-house"></i></span><span class="text-[8.5px] font-bold text-white">Home</span></div><div class="flex flex-col items-center gap-1 py-1.5"><span class="w-8 h-8 rounded-[9px] grid place-items-center text-[12px] text-[#A4A8B5]"><i class="fa-solid fa-wallet"></i></span><span class="text-[8.5px] font-bold text-[#A4A8B5]">Money</span></div><div class="flex flex-col items-center gap-1 py-1.5"><span class="w-8 h-8 rounded-[9px] grid place-items-center text-[12px] text-[#A4A8B5]"><i class="fa-solid fa-shirt"></i></span><span class="text-[8.5px] font-bold text-[#A4A8B5]">Work</span></div><div class="flex flex-col items-center gap-1 py-1.5"><span class="w-8 h-8 rounded-[9px] grid place-items-center text-[12px] text-[#A4A8B5]"><i class="fa-solid fa-list-check"></i></span><span class="text-[8.5px] font-bold text-[#A4A8B5]">Tasks</span></div><div class="flex flex-col items-center gap-1 py-1.5"><span class="w-8 h-8 rounded-[9px] grid place-items-center text-[12px] text-[#A4A8B5]"><i class="fa-solid fa-file-lines"></i></span><span class="text-[8.5px] font-bold text-[#A4A8B5]">Docs</span></div><div class="flex flex-col items-center gap-1 py-1.5"><span class="w-8 h-8 rounded-[9px] grid place-items-center text-[12px] text-[#A4A8B5]"><i class="fa-solid fa-folder-open"></i></span><span class="text-[8.5px] font-bold text-[#A4A8B5]">Files</span></div><div class="flex flex-col items-center gap-1 py-1.5"><span class="w-8 h-8 rounded-[9px] grid place-items-center text-[12px] text-[#A4A8B5]"><i class="fa-solid fa-table-cells"></i></span><span class="text-[8.5px] font-bold text-[#A4A8B5]">Sheets</span></div></div>
          <div class="w-[170px] rounded-xl bg-white border border-[#E6E7EC] p-2 hidden"><div class="font-extrabold text-[13px] px-2 py-1.5">Home</div><div class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold bg-blue-soft text-blue-deep"><i class="fa-solid fa-gauge-high w-3.5 text-center text-[10px] text-blue"></i>Dashboard</div><div class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold text-[#3B3E48]"><i class="fa-solid fa-bullseye w-3.5 text-center text-[10px] text-[#8B8E98]"></i>Goals</div><div class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold text-[#3B3E48]"><i class="fa-solid fa-grip w-3.5 text-center text-[10px] text-[#8B8E98]"></i>All sections</div></div>
          <div class="flex-1 min-w-0 rounded-xl bg-[#FBFBFC] border border-[#E6E7EC] p-4 md:p-5 text-left overflow-hidden">
            <div class="flex items-center justify-between"><div><div class="text-[11px] text-muted font-semibold">Monday 12 October</div><div class="text-lg md:text-xl font-extrabold tracking-tight">Good morning, Victor</div></div><span class="hidden sm:inline-flex bg-white border border-line rounded-lg text-[10.5px] font-bold p-0.5"><span class="px-2 py-1 text-muted">Week</span><span class="px-2 py-1 bg-paper rounded-md">Month</span></span></div>
            <div class="flex gap-1.5 mt-3 flex-wrap"><span class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10.5px] font-bold bg-blue text-white"><i class="fa-solid fa-plus "></i>Record sale</span><span class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10.5px] font-bold bg-white border border-line"><i class="fa-solid fa-minus text-blue"></i>Expense</span><span class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10.5px] font-bold bg-white border border-line"><i class="fa-solid fa-list-check text-blue"></i>New task</span><span class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10.5px] font-bold bg-white border border-line"><i class="fa-solid fa-file-lines text-blue"></i>New doc</span></div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3"><div class="rounded-xl p-3 bg-white border border-[#E8E9EE]"><div class="text-[9px] font-extrabold uppercase tracking-wider text-muted">Money in</div><div class="text-[15px] md:text-lg font-extrabold tracking-tight mt-1">₦1.28M</div><svg viewBox="0 0 100 24" class="w-full h-5 mt-1" preserveAspectRatio="none"><path d="M0 20 L15 16 L30 17 L45 11 L60 12 L75 7 L100 3" fill="none" stroke="#3D2EFF" stroke-width="2"/></svg></div><div class="rounded-xl p-3 bg-white border border-[#E8E9EE]"><div class="text-[9px] font-extrabold uppercase tracking-wider text-muted">Money out</div><div class="text-[15px] md:text-lg font-extrabold tracking-tight mt-1">₦412k</div><svg viewBox="0 0 100 24" class="w-full h-5 mt-1" preserveAspectRatio="none"><path d="M0 20 L15 16 L30 17 L45 11 L60 12 L75 7 L100 3" fill="none" stroke="#9BBF00" stroke-width="2"/></svg></div><div class="rounded-xl p-3 bg-gradient-to-br from-[#5A4DFF] to-[#2A1ED6] text-white"><div class="text-[9px] font-extrabold uppercase tracking-wider text-white/70">Profit</div><div class="text-[15px] md:text-lg font-extrabold tracking-tight mt-1">₦872k</div><svg viewBox="0 0 100 24" class="w-full h-5 mt-1" preserveAspectRatio="none"><path d="M0 20 L15 16 L30 17 L45 11 L60 12 L75 7 L100 3" fill="none" stroke="#fff" stroke-width="2"/></svg></div><div class="rounded-xl p-3 bg-white border border-[#E8E9EE]"><div class="text-[9px] font-extrabold uppercase tracking-wider text-muted">Owed to you</div><div class="text-[15px] md:text-lg font-extrabold tracking-tight mt-1">₦95k</div><svg viewBox="0 0 100 24" class="w-full h-5 mt-1" preserveAspectRatio="none"><path d="M0 20 L15 16 L30 17 L45 11 L60 12 L75 7 L100 3" fill="none" stroke="#3D2EFF" stroke-width="2"/></svg></div></div>
            <div class="grid md:grid-cols-[1.25fr_1fr] gap-2 mt-2">
              <div class="rounded-xl bg-white border border-[#E8E9EE] overflow-hidden"><div class="flex items-center justify-between px-3 pt-2.5 pb-1.5"><b class="text-[12px]">My work</b><span class="text-[10px] font-bold text-blue">All tasks</span></div><table class="w-full text-[10.5px]"><tbody><tr class="border-t border-[#F0F0F4]"><td class="py-2 pl-3"><span class="flex items-center gap-2"><span class="w-3.5 h-3.5 rounded-full border-2 border-[#CFCFC8]"></span><span class="font-semibold ">Wedding outfits × 6</span></span></td><td><span class="inline-flex items-center gap-1"><span class="w-4 h-4 rounded-full bg-blue-soft text-blue grid place-items-center text-[7px] font-extrabold">G</span>Grace O.</span></td><td><span class='bz-prio bz-prio-urgent !text-[9px] !py-0.5'><i class='fa-solid fa-flag'></i>Urgent</span></td><td class="pr-3 text-muted">Today</td></tr><tr class="border-t border-[#F0F0F4]"><td class="py-2 pl-3"><span class="flex items-center gap-2"><span class="w-3.5 h-3.5 rounded-full border-2 border-[#CFCFC8]"></span><span class="font-semibold ">Send quote to Ada Bakes</span></span></td><td><span class="inline-flex items-center gap-1"><span class="w-4 h-4 rounded-full bg-blue-soft text-blue grid place-items-center text-[7px] font-extrabold">A</span>Ada Bakes</span></td><td><span class='bz-prio bz-prio-high !text-[9px] !py-0.5'><i class='fa-solid fa-flag'></i>High</span></td><td class="pr-3 text-danger font-bold">Yesterday</td></tr><tr class="border-t border-[#F0F0F4]"><td class="py-2 pl-3"><span class="flex items-center gap-2"><span class="w-3.5 h-3.5 rounded-full border-2 border-[#CFCFC8]"></span><span class="font-semibold ">Restock fabric</span></span></td><td><span class="inline-flex items-center gap-1"><span class="w-4 h-4 rounded-full bg-blue-soft text-blue grid place-items-center text-[7px] font-extrabold">—</span>—</span></td><td></td><td class="pr-3 text-muted">Tue</td></tr><tr class="border-t border-[#F0F0F4]"><td class="py-2 pl-3"><span class="flex items-center gap-2"><span class="w-3.5 h-3.5 rounded-full border-2 border-blue bg-blue"></span><span class="font-semibold line-through text-muted">Invoice Kings College</span></span></td><td><span class="inline-flex items-center gap-1"><span class="w-4 h-4 rounded-full bg-blue-soft text-blue grid place-items-center text-[7px] font-extrabold">K</span>Kings</span></td><td></td><td class="pr-3 text-muted">Mon</td></tr></tbody></table></div>
              <div class="rounded-xl bg-white border border-[#E8E9EE] p-3 hidden md:block"><b class="text-[12px]">Cash flow</b><div class="flex items-end gap-1 h-[118px] mt-2"><i class="flex-1 rounded-t-[4px] bg-blue" style="height:40%"></i><i class="flex-1 rounded-t-[4px] bg-yellow" style="height:22%"></i><i class="flex-1 rounded-t-[4px] bg-blue" style="height:55%"></i><i class="flex-1 rounded-t-[4px] bg-blue" style="height:48%"></i><i class="flex-1 rounded-t-[4px] bg-yellow" style="height:18%"></i><i class="flex-1 rounded-t-[4px] bg-blue" style="height:62%"></i><i class="flex-1 rounded-t-[4px] bg-blue" style="height:58%"></i><i class="flex-1 rounded-t-[4px] bg-yellow" style="height:26%"></i><i class="flex-1 rounded-t-[4px] bg-blue" style="height:72%"></i><i class="flex-1 rounded-t-[4px] bg-blue" style="height:66%"></i><i class="flex-1 rounded-t-[4px] bg-yellow" style="height:30%"></i><i class="flex-1 rounded-t-[4px] bg-blue" style="height:88%"></i><i class="flex-1 rounded-t-[4px] bg-blue" style="height:80%"></i><i class="flex-1 rounded-t-[4px] bg-yellow" style="height:34%"></i><i class="flex-1 rounded-t-[4px] bg-blue" style="height:95%"></i></div></div>
            </div>
          </div>
        </div>
      '''

from home_parts import hero, showcase, GAMES, facts, TRYIT, stories, VIDEO
home = head("Tallyo · One app for all your work", 0) + '''<body class="bg-paper overflow-x-hidden">
''' + pub_header(0) + hero(JOBS) + facts() + showcase(MOCK) + TRYIT + '''
<!-- PRODUCT TOUR -->
<section id="tour" class="max-w-6xl mx-auto px-5 pt-28">
  <div class="text-center max-w-2xl mx-auto" data-reveal="up"><div class="bz-kicker">Everything works together</div><h2 class="text-3xl md:text-[2.8rem] font-extrabold leading-[1.05] mt-3 tracking-tight">Your tasks, your clients and your money, connected.</h2>
    <p class="text-lg text-muted mt-4">Finish a job and the payment lands in your books. Snap a receipt and it's in your expense report. No copying between apps.</p></div>
  <div class="flex flex-wrap justify-center gap-2 mt-10" id="tt" role="tablist">''' + ''.join(f'<button role="tab" data-t="{k}" class="bz-tab"><i class="fa-solid {v[0]}"></i>{v[1]}</button>' for k,v in TOUR.items()) + '''</div>
  <div class="mt-8 rounded-[30px] bg-white border border-line p-3 md:p-4 shadow-[0_50px_100px_-50px_rgba(21,23,31,.5)]" data-reveal="zoom">
    <div class="rounded-[22px] bg-paper grid grid-cols-1 lg:grid-cols-[1fr_1.7fr] overflow-hidden min-h-[440px]">
      <div class="p-7 md:p-9 flex flex-col" id="tinfo"></div>
      <div class="min-w-0 overflow-x-auto p-5 md:p-8 bg-[linear-gradient(135deg,#F1F0FF,#F5F5F3_60%)] grid items-center" id="tview"></div>
    </div>
  </div>
</section>

<!-- JOBS -->
<section id="jobs" class="max-w-6xl mx-auto px-5 pt-28">
  <div class="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-10 items-center">
    <div data-reveal="up"><div class="bz-kicker">Made for your work</div><h2 class="text-3xl md:text-[2.6rem] font-extrabold leading-[1.05] mt-3 tracking-tight">32 kinds of work. One that fits you.</h2>
      <p class="text-lg text-muted mt-4 leading-relaxed">Tell Tallyo what you do when you sign up. It switches on the right sections, uses the right words (clients, patients, guests, members) and builds your dashboard around them.</p>
      <div class="flex flex-wrap gap-2 mt-7" id="jt"></div></div>
    <div class="min-w-0 rounded-[26px] border border-line bg-white p-2 md:p-3 shadow-[0_40px_90px_-40px_rgba(21,23,31,.45)]" data-reveal="zoom">
      <div class="rounded-[20px] overflow-hidden grid grid-cols-[60px_minmax(0,1fr)] md:grid-cols-[200px_1fr] bg-paper min-h-[400px]"><aside class="bg-[#0E1117] p-2 md:p-4" id="js"></aside><div class="p-4 md:p-6" id="jd"></div></div>
    </div>
  </div>
</section>

''' + stories() + VIDEO + '''
<!-- BENTO -->
<section id="features" class="max-w-6xl mx-auto px-5 pt-28">
  <div class="text-center max-w-2xl mx-auto" data-reveal="up"><div class="bz-kicker">Features</div><h2 class="text-3xl md:text-[2.6rem] font-extrabold leading-[1.05] mt-3 tracking-tight">Powerful enough for a team. Simple enough for your phone.</h2></div>
  <div class="grid md:grid-cols-6 gap-4 mt-12" data-stagger="60">''' + ''.join(f'''<article data-reveal="up" class="bz-bento md:col-span-{span} {cls}"><span class="w-12 h-12 rounded-full grid place-items-center text-lg {ib}"><i class="fa-solid {i}"></i></span><h3 class="text-xl font-extrabold mt-5 leading-tight">{t}</h3><p class="mt-2 leading-relaxed {pc}">{d}</p></article>''' for span,cls,ib,pc,i,t,d in [
    (3,"!bg-ink text-white","bg-yellow text-ink","text-white/70","fa-wand-magic-sparkles","Answers, not just numbers","Ask “who owes me?” or “where is my money going?” and get answers from your own records in seconds."),
    (3,"","bg-paper text-ink","text-muted","fa-file-invoice-dollar","Expenses on autopilot","Snap receipts, add mileage, group them into reports and export a clean PDF your client or boss can approve."),
    (2,"","bg-paper text-ink","text-muted","fa-list-check","Boards, lists, calendar","Every task and job in the view that suits you."),
    (2,"","bg-paper text-ink","text-muted","fa-stopwatch","Time tracking","Start a timer, log hours, bill straight from your timesheet."),
    (2,"","bg-paper","text-muted","fa-bullseye","Goals","Set targets for sales, savings or clients and watch the bar fill."),
    (2,"","bg-paper","text-muted","fa-brands fa-whatsapp","WhatsApp built in","Send invoices, reminders and price lists in one tap."),
    (2,"","bg-paper text-ink","text-muted","fa-folder-tree","Files & folders","Upload whole folders and keep files with each project."),
    (2,"","bg-paper text-ink","text-muted","fa-table-cells","Spreadsheets & Excel","Formulas, templates, and instant analysis of any Excel file."),
  ]).replace('fa-solid fa-brands','fa-brands') + '''</div>
</section>

<!-- HOW -->
<section class="max-w-6xl mx-auto px-5 pt-28">
  <div class="grid md:grid-cols-3 gap-4">''' + ''.join(f'''<div data-reveal="up" class="relative bz-card !rounded-[24px] p-7"><span class="text-[3.2rem] font-extrabold leading-none text-blue/15 absolute right-6 top-4">{n}</span><span class="w-12 h-12 rounded-full bg-ink text-yellow grid place-items-center text-lg"><i class="fa-solid {i}"></i></span><h3 class="text-lg font-extrabold mt-5">{t}</h3><p class="text-muted mt-1.5 leading-relaxed">{d}</p></div>''' for n,i,t,d in [("1","fa-user-plus","Sign up free","Just your name, email and a password. No card, no setup call."),("2","fa-shapes","Pick what you do","Choose from 32 kinds of work. Tallyo switches on the right sections."),("3","fa-rocket","Run your work","Add tasks, clients and sales. Tallyo keeps the books and shows you how you're doing.")]) + '''</div>
</section>

''' + GAMES + '''
<!-- PRICING -->
<section id="pricing" class="max-w-5xl mx-auto px-5 pt-28">
  <div class="text-center" data-reveal="up"><div class="bz-kicker">Pricing</div><h2 class="text-3xl md:text-[2.6rem] font-extrabold leading-[1.05] mt-3 tracking-tight">Start free. Go Pro when you grow.</h2></div>
  <div class="grid md:grid-cols-2 gap-4 mt-12">
    <div class="bz-card !rounded-[26px] p-8" data-reveal="up"><div class="font-extrabold text-lg">Free</div><div class="text-4xl font-extrabold tracking-tightest mt-3">₦0</div><p class="text-muted mt-1">For getting started.</p>
      <ul class="mt-6 space-y-3 text-[15px]">''' + ''.join(f'<li class="flex gap-3"><i class="fa-solid fa-check text-blue mt-1"></i>{x}</li>' for x in ["Every section for your job","Tasks, notes, goals and expense reports","Unlimited ledger entries and records","250 MB of files · 3 spreadsheets","Last 30 days on your dashboard"]) + '''</ul><a href="signup.html" class="bz-btn bz-btn-ghost w-full mt-8 !py-3">Start free</a></div>
    <div class="relative rounded-[26px] p-8 bg-ink text-white overflow-hidden" data-reveal="up" data-delay="120"><div class="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-blue/40 blur-2xl" aria-hidden="true"></div>
      <div class="relative"><div class="flex items-center justify-between"><div class="font-extrabold text-lg">Pro</div><span class="rounded-full bg-yellow text-ink text-xs font-extrabold px-3 py-1">Best value</span></div>
      <div class="text-4xl font-extrabold tracking-tightest mt-3"><span id="p-month">₦3,500</span><span class="text-base text-white/50 font-semibold"> / month</span></div><p class="text-white/60 mt-1">or <span id="p-year">₦35,000</span> a year (2 months free)</p>
      <ul class="mt-6 space-y-3 text-[15px]">''' + ''.join(f'<li class="flex gap-3"><i class="fa-solid fa-check text-yellow mt-1"></i>{x}</li>' for x in ["Everything in Free","Your full history and every report","10 GB of files · unlimited spreadsheets","Unlimited receipt photos","300 AI credits every month","No ads"]) + '''</ul><a href="signup.html?plan=pro" class="bz-btn w-full mt-8 !py-3 !bg-yellow !text-ink hover:!bg-white">Get Pro</a></div></div>
  </div>
</section>

<!-- FAQ -->
<section class="max-w-3xl mx-auto px-5 pt-28">
  <h2 class="text-3xl font-extrabold text-center tracking-tight" data-reveal="up">Questions</h2>
  <div class="mt-8 space-y-3">''' + ''.join(f'<details class="bz-faq" data-reveal="up"><summary>{q}<i class="fa-solid fa-plus"></i></summary><p>{a}</p></details>' for q,a in [
    ("Is Tallyo really free?","Yes. The Free plan has every section for your job, with no time limit. Pro adds your full history, more storage, AI credits and removes ads."),
    ("Does it work on my phone?","Yes. Tallyo runs in any browser on Android, iPhone, tablet or computer. Nothing to install."),
    ("I do more than one kind of work. Can I add both?","Yes. Pick your main job and up to four side jobs, or add any section from “All sections”."),
    ("Is my data private?","Your records belong to you and only you can see them. You can download your ledger as a spreadsheet any time."),
    ("Can I bring my Excel sheets?","Yes. Drop an Excel or CSV file in and Tallyo shows your totals, best sellers and trends, then lets you import the rows."),
  ]) + '''</div>
</section>

<!-- CTA -->
<section class="max-w-6xl mx-auto px-5 pt-28">
  <div class="relative rounded-[32px] bg-blue text-white overflow-hidden px-8 py-14 md:px-14 md:py-16 grid md:grid-cols-[1.4fr_1fr] items-center gap-8" data-reveal="zoom">
    <div class="absolute inset-0 opacity-25 bz-grid-bg-dark" aria-hidden="true"></div>
    <div class="relative"><h2 class="text-3xl md:text-[2.8rem] font-extrabold leading-[1.04] tracking-tight">Your work deserves better than a notebook and five apps.</h2><p class="text-white/80 text-lg mt-4 max-w-[44ch]">Set up Tallyo for your job in under a minute.</p>
      <div class="flex flex-wrap gap-3 mt-8"><a href="signup.html" class="bz-btn !bg-white !text-ink hover:!bg-yellow !px-7 !py-3.5 !text-base">Start free</a><a href="pricing.html" class="bz-btn !bg-transparent !text-white border border-white/40 hover:!bg-white/10 !px-6 !py-3.5 !text-base">See pricing</a></div></div>
    <div class="relative hidden md:grid grid-cols-2 gap-3">''' + ''.join(f'<div class="rounded-2xl bg-white/12 border border-white/15 p-4"><i class="fa-solid {i} text-yellow"></i><div class="font-extrabold mt-2">{t}</div><div class="text-[12px] text-white/70">{d}</div></div>' for i, t, d in [("fa-mobile-screen", "Any phone", "Runs in the browser"), ("fa-lock", "Private", "Only you see your records"), ("fa-file-export", "Yours to keep", "Download to Excel any time"), ("fa-wand-magic-sparkles", "Tally AI", "Answers from your data")]) + '''</div>
  </div>
</section>
''' + pub_footer(0) + '''
<script>
(() => {
  // hero carousel
  const tr = document.getElementById("hcTrack"), cards = [...tr.children], dots = [...document.querySelectorAll("#hcDots i")];
  let idx = 0, auto;
  const step = () => cards[0].getBoundingClientRect().width + 20;
  const go = (i, user) => { idx = (i + cards.length) % cards.length; tr.scrollTo({ left: idx * step(), behavior: "smooth" }); if (user) { clearInterval(auto); auto = setInterval(next, 6500); } };
  const next = () => { if (document.hidden) return; const atEnd = tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 8; go(atEnd ? 0 : idx + 1); };
  const mark = () => { idx = Math.round(tr.scrollLeft / step()); dots.forEach((d, n) => d.classList.toggle("on", n === idx)); cards.forEach((c, n) => c.classList.toggle("dim", n < idx)); };
  tr.addEventListener("scroll", () => requestAnimationFrame(mark), { passive: true });
  document.getElementById("hcPrev").onclick = () => go(idx - 1, true);
  document.getElementById("hcNext").onclick = () => go(idx + 1, true);
  dots.forEach((d, n) => (d.onclick = () => go(n, true)));
  tr.addEventListener("pointerenter", () => clearInterval(auto)); tr.addEventListener("pointerleave", () => { clearInterval(auto); auto = setInterval(next, 6500); });
  addEventListener("resize", () => go(idx));
  mark(); auto = setInterval(next, 6500);


  // facts count-up
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const b = e.target, n = +b.dataset.count; io.unobserve(b); let t0 = null; const step = (t) => { t0 = t0 || t; const p = Math.min(1, (t - t0) / 900); b.textContent = n === 0 ? "₦0" : Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }), { threshold: .5 });
  document.querySelectorAll("[data-count]").forEach((b) => { if (b.dataset.count === "0") b.textContent = "₦0"; io.observe(b); });

  // try-it mini ledger
  const T = { e: [] }, fmt = (n) => "₦" + Math.round(n).toLocaleString("en-NG");
  const tIn = document.getElementById("tIn"), tOut = document.getElementById("tOut"), tP = document.getElementById("tP");
  const bump = (el, v) => { el.textContent = v; el.classList.add("bump"); setTimeout(() => el.classList.remove("bump"), 180); };
  function tDraw() {
    const inn = T.e.filter((x) => x.t === "sale").reduce((a, x) => a + x.a, 0), out = T.e.filter((x) => x.t === "expense").reduce((a, x) => a + x.a, 0), p = inn - out;
    bump(tIn, fmt(inn)); bump(tOut, fmt(out)); bump(tP, (p < 0 ? "−" : "") + fmt(Math.abs(p)));
    const last = T.e.slice(-12), mx = Math.max(1, ...last.map((x) => x.a));
    document.getElementById("tChart").innerHTML = last.map((x) => `<i style="height:${Math.max(6, (x.a / mx) * 100)}%;background:${x.t === "sale" ? "#3D2EFF" : "#DDFF4A"}"></i>`).join("") || Array.from({ length: 12 }, () => '<i style="height:6%;background:#EEF0F6"></i>').join("");
    document.getElementById("tList").innerHTML = T.e.length ? T.e.slice().reverse().map((x) => `<div class="hc-row"><span class="hc-ic ${x.t === "sale" ? "bg-blue-soft text-blue" : "bg-yellow-soft text-yellow-deep"}"><i class="fa-solid ${x.t === "sale" ? "fa-plus" : "fa-minus"}"></i></span><span class="min-w-0 flex-1"><b>${BZ.esc(x.n)}</b><small>Just now · ${x.t === "sale" ? "Sale" : "Expense"}</small></span><b class="${x.t === "sale" ? "" : "text-muted"}">${x.t === "sale" ? "+" : "−"}${fmt(x.a)}</b></div>`).join("") : '<p class="hc-try-empty">Your entries show up here.</p>';
    const keep = inn ? Math.round((p / inn) * 100) : 0;
    document.getElementById("tAiT").innerHTML = !T.e.length ? "Add a sale and Tally AI will tell you how you're doing." : !inn ? "You've only spent so far. Record a sale to see your profit." : p < 0 ? `You're <b>${fmt(-p)}</b> down. Your costs are higher than your sales.` : `You keep <b>₦${keep}</b> of every ₦100 you sell. ${keep > 60 ? "Nice margin!" : "Watch those costs."}`;
  }
  const tAdd = (t, a, n) => { if (!(a > 0)) return; T.e.push({ t, a, n: n || (t === "sale" ? "Sale" : "Expense") }); if (T.e.length > 40) T.e.shift(); tDraw(); };
  document.querySelector(".hc-try-quick").onclick = (e) => { const b = e.target.closest("[data-q]"); if (b) tAdd(b.dataset.q, +b.dataset.a, b.dataset.n); };
  document.getElementById("tryF").onsubmit = (e) => { e.preventDefault(); tAdd(document.getElementById("tryT").value, +document.getElementById("tryA").value, document.getElementById("tryN").value.trim()); document.getElementById("tryA").value = ""; document.getElementById("tryN").value = ""; };
  tDraw();

  // demo video: plays media/home-demo.mp4 if present, otherwise an animated preview
  const hv = document.getElementById("homeVid"), hvBox = hv.parentElement, hvBtn = document.getElementById("homeVidBtn");
  hv.addEventListener("loadeddata", () => { hvBox.classList.add("has"); });
  hvBtn.onclick = () => { if (hv.paused) { hv.muted = false; hv.play(); hvBtn.innerHTML = '<i class="fa-solid fa-pause"></i>'; } else { hv.pause(); hvBtn.innerHTML = '<i class="fa-solid fa-play"></i>'; } };
  new IntersectionObserver((es) => es.forEach((e) => { if (hvBox.classList.contains("has")) { if (e.isIntersecting) hv.play().catch(() => {}); else hv.pause(); } }), { threshold: .4 }).observe(hvBox);
  const SC = [
    ["Record a sale in two taps", '<div class="hc-vcard"><div class="flex justify-between text-sm font-bold opacity-80"><span>New sale</span><span>Today</span></div><div class="text-3xl font-extrabold mt-2">₦45,000</div><div class="text-sm opacity-80 mt-1">Agbada sewing · Mrs Bello · Transfer</div></div>'],
    ["Send invoices on WhatsApp", '<div class="hc-vcard"><div class="flex items-center gap-3"><i class="fa-brands fa-whatsapp text-3xl"></i><div><b>INV-0042 sent</b><div class="text-sm opacity-80">₦450,000 · due 18 Oct</div></div></div></div>'],
    ["Snap receipts, Tallyo reads them", '<div class="hc-vcard"><div class="flex items-center gap-3"><i class="fa-solid fa-receipt text-3xl text-yellow"></i><div><b>Total Energies</b><div class="text-sm opacity-80">Fuel · ₦18,500 · read automatically</div></div></div></div>'],
    ["Ask Tally AI anything", '<div class="hc-vcard"><div class="text-sm opacity-80">Who owes me the most?</div><div class="font-bold mt-2">Emeka owes you ₦240,000. Start with him.</div></div>'],
  ];
  let si = 0; const vs = document.getElementById("hcVStage"), vc = document.getElementById("hcVCap");
  const scene = () => { if (hvBox.classList.contains("has")) return; const [c, h] = SC[si++ % SC.length]; vs.innerHTML = h; vc.textContent = c; };
  scene(); setInterval(() => { if (!document.hidden) scene(); }, 3200);

  // product tour
  const TOUR = ''' + __import__('json').dumps({k:{"icon":v[0],"t":v[1],"d":v[2],"pts":v[3],"html":v[4]} for k,v in TOUR.items()}) + ''';
  const tt = document.getElementById("tt"), ti = document.getElementById("tinfo"), tv = document.getElementById("tview"); let cur = "tasks", timer;
  function show(k, user) { cur = k; const t = TOUR[k];
    tt.querySelectorAll("[data-t]").forEach((b) => { b.classList.toggle("on", b.dataset.t === k); b.setAttribute("aria-selected", b.dataset.t === k); });
    ti.innerHTML = `<div class="bz-sc-in"><span class="w-12 h-12 rounded-full bg-ink text-yellow grid place-items-center text-lg"><i class="fa-solid ${t.icon}"></i></span><h3 class="text-2xl md:text-[1.9rem] font-extrabold leading-tight mt-5">${t.t}</h3><p class="text-muted mt-3 leading-relaxed">${t.d}</p>
      <ul class="mt-6 space-y-3 text-[15px] font-semibold">${t.pts.map((p) => `<li class="flex gap-3"><span class="w-6 h-6 rounded-full bg-blue-soft text-blue grid place-items-center text-[11px] shrink-0 mt-0.5"><i class="fa-solid fa-check"></i></span>${p}</li>`).join("")}</ul>
      <a href="signup.html" class="bz-btn bz-btn-primary mt-8 w-fit">Try it free <i class="fa-solid fa-arrow-right"></i></a></div>`;
    tv.innerHTML = `<div class="bz-sc-in">${t.html}</div>`;
    if (user) clearInterval(timer); }
  tt.onclick = (e) => { const b = e.target.closest("[data-t]"); if (b) show(b.dataset.t, true); };
  show("tasks"); const keys = Object.keys(TOUR);
  timer = setInterval(() => { if (document.hidden) return; show(keys[(keys.indexOf(cur) + 1) % keys.length]); }, 7000);
  tt.addEventListener("pointerenter", () => clearInterval(timer), { once: true });

  // job switcher
  const J = {
    trader: { l: "Trader", i: "fa-store", side: [["fa-bag-shopping","Orders"],["fa-boxes-stacked","Inventory"],["fa-file-invoice","Invoices"]], stats: [["Sales this month","₦1.28M"],["Low stock","4"],["Owed to you","₦96k"]], list: ["Rice 50kg · 3 left · reorder", "Order for Funke · due Fri", "INV-0042 · Chuks · ₦171,500"] },
    tailor: { l: "Tailor", i: "fa-shirt", side: [["fa-bag-shopping","Orders"],["fa-ruler","Measurements"],["fa-calendar-check","Appointments"],["fa-images","Portfolio"]], stats: [["Orders due","6"],["Fittings today","2"],["Clients measured","48"]], list: ["Fitting · Amaka · 2:00pm", "Agbada × 2 · Musa · due Sat", "Aso-ebi × 6 · Grace · ready"] },
    programmer: { l: "Developer", i: "fa-code", side: [["fa-diagram-project","Projects"],["fa-code","Snippets"],["fa-file-invoice","Invoices"],["fa-terminal","Dev tools"]], stats: [["Hours this week","31.5h"],["Unpaid","₦850k"],["Active projects","3"]], list: ["⏱ Shop API · 1h 20m running", "Deadline · School portal · Mon", "INV-0019 · ₦450,000 · sent"] },
    salon: { l: "Salon", i: "fa-scissors", side: [["fa-calendar-check","Appointments"],["fa-boxes-stacked","Inventory"],["fa-images","Portfolio"]], stats: [["Bookings today","9"],["Money in today","₦86k"],["Low on","Relaxer"]], list: ["10:00 · Knotless braids · Tolu", "12:30 · Haircut · James", "3:00 · Wig install · Sade"] },
    lawyer: { l: "Lawyer", i: "fa-scale-balanced", side: [["fa-gavel","Cases"],["fa-calendar-check","Appointments"],["fa-file-invoice","Invoices"]], stats: [["Hearings this week","3"],["Fees owing","₦1.4M"],["Active cases","12"]], list: ["Court · FHC/L/CS/221 · Tue 9am", "Consultation · Mr Bello · 2pm", "INV-0108 · retainer · ₦500,000"] },
    tutor: { l: "Tutor", i: "fa-chalkboard-user", side: [["fa-user-graduate","Students"],["fa-calendar-check","Appointments"]], stats: [["Present today","14/16"],["Fees owing","₦120k"],["Lessons","11"]], list: ["Chidi · JSS2 Maths · owes ₦20k", "Lesson · SS3 Physics · 4pm", "Ada · exam prep · fees paid"] },
    shortlet: { l: "Shortlet", i: "fa-bed", side: [["fa-bed","Bookings"],["fa-boxes-stacked","Inventory"]], stats: [["Guests in","4"],["Check-ins today","2"],["Balance due","₦310k"]], list: ["Check-in · Apt 2B · Mr & Mrs Cole", "Check-out · Studio 1 · 11am", "Reserved · Apt 3A · Fri–Sun"] },
    transport: { l: "Driver", i: "fa-truck", side: [["fa-route","Trips"]], stats: [["Kept this week","₦142k"],["Trips","23"],["Fuel","₦58k"]], list: ["Airport run · ₦18,000", "Delivery · Ikeja · ₦6,500", "Interstate · ₦45,000"] },
  };
  const jt = document.getElementById("jt"), js = document.getElementById("js"), jd = document.getElementById("jd");
  jt.innerHTML = Object.entries(J).map(([k, j]) => `<button data-j="${k}" class="bz-jbtn"><span><i class="fa-solid ${j.i}"></i></span>${j.l}</button>`).join("") + `<a href="signup.html" class="bz-jbtn"><span><i class="fa-solid fa-plus"></i></span>24 more</a>`;
  function job(k) { const j = J[k];
    jt.querySelectorAll("[data-j]").forEach((b) => b.classList.toggle("on", b.dataset.j === k));
    const row = (i, t, on) => `<div class="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] font-semibold ${on ? "bg-white/10 text-white" : "text-white/60"}"><i class="fa-solid ${i} w-4 text-center ${on ? "text-yellow" : "text-white/40"}"></i><span class="hidden md:inline truncate">${t}</span></div>`;
    js.innerHTML = `<div class="hidden md:block px-2.5 pb-3 text-white font-extrabold">tallyo</div>` + row("fa-house", "Dashboard", 1) + row("fa-list-check", "Tasks") + row("fa-book", "Ledger") + `<div class="hidden md:block text-[10px] font-bold uppercase tracking-widest text-white/35 px-2.5 pt-3 pb-1">Your work</div>` + j.side.map(([i, t]) => `<div class="bz-sc-in">${row(i, t)}</div>`).join("");
    jd.innerHTML = `<div class="bz-sc-in"><div class="flex items-center gap-3"><span class="w-11 h-11 rounded-full bg-blue text-white grid place-items-center"><i class="fa-solid ${j.i}"></i></span><div><div class="text-xs text-muted font-semibold">Good morning</div><div class="font-extrabold">${j.l} dashboard</div></div></div>
      <div class="grid grid-cols-3 gap-2 md:gap-3 mt-5">${j.stats.map(([l, v], n) => `<div class="rounded-2xl ${n === 0 ? "bg-blue text-white" : "bg-white border border-line"} p-3 md:p-4"><div class="text-[10px] md:text-[11px] font-bold uppercase tracking-wider ${n === 0 ? "text-white/70" : "text-muted"}">${l}</div><div class="text-lg md:text-2xl font-extrabold tracking-tight mt-1">${v}</div></div>`).join("")}</div>
      <div class="rounded-2xl bg-white border border-line mt-3 divide-y divide-line">${j.list.map((t, n) => `<div class="flex items-center gap-3 px-4 py-3 text-sm"><span class="w-8 h-8 rounded-full grid place-items-center text-xs ${n === 0 ? "bg-yellow text-ink" : "bg-paper"}"><i class="fa-solid ${j.side[Math.min(n, j.side.length - 1)][0]}"></i></span><span class="font-semibold truncate">${t}</span></div>`).join("")}</div></div>`; }
  jt.onclick = (e) => { const b = e.target.closest("[data-j]"); if (b) job(b.dataset.j); };
  job("trader");
})();
BZ.api.q("billing:prices", {}, { auth: false }).then((p) => {
  document.getElementById("p-month").textContent = BZ.money(p.pro_monthly.amount / 100);
  document.getElementById("p-year").textContent = BZ.money(p.pro_yearly.amount / 100);
}).catch(() => {});
</script></body></html>'''
write("index.html", home)
print("ok")

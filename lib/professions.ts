export type Profession = {
  id: string;
  label: string;
  saleCats: string[];
  expenseCats: string[];
  starterTasks: string[];
  partyLabel: string;
};

const common = ["Rent", "Transport", "Data & airtime", "Electricity", "Salaries", "Other"];

export const PROFESSIONS: Profession[] = [
  { id: "trader", label: "Shop or trader", partyLabel: "Customer", saleCats: ["Goods sold", "Wholesale", "Services"], expenseCats: ["Stock purchase", "Packaging", ...common], starterTasks: ["Count today's stock", "Follow up on unpaid debts", "Restock fast-moving items"] },
  { id: "tailor", label: "Tailor or fashion", partyLabel: "Client", saleCats: ["Sewing job", "Alterations", "Ready-made sales"], expenseCats: ["Fabric", "Thread & buttons", "Machine repair", ...common], starterTasks: ["List jobs due this week", "Call clients for fittings", "Buy fabric for next orders"] },
  { id: "programmer", label: "Developer or designer", partyLabel: "Client", saleCats: ["Project payment", "Retainer", "Consulting"], expenseCats: ["Hosting & domains", "Software & tools", "Internet data", ...common], starterTasks: ["Send invoice for finished work", "Renew domains and hosting", "Plan this week's deliverables"] },
  { id: "food", label: "Food and catering", partyLabel: "Customer", saleCats: ["Meals", "Catering order", "Drinks"], expenseCats: ["Ingredients", "Gas & fuel", "Packaging", ...common], starterTasks: ["Check ingredient stock", "Confirm tomorrow's orders", "Pay suppliers"] },
  { id: "beauty", label: "Salon or beauty", partyLabel: "Client", saleCats: ["Hair", "Nails", "Makeup", "Products"], expenseCats: ["Products & supplies", "Equipment", ...common], starterTasks: ["Confirm tomorrow's bookings", "Restock products", "Clean and sanitize tools"] },
  { id: "transport", label: "Driver or logistics", partyLabel: "Customer", saleCats: ["Trips", "Deliveries", "Hire"], expenseCats: ["Fuel", "Maintenance", "Parking & levies", ...common], starterTasks: ["Service the vehicle", "Record today's fuel", "Collect unpaid delivery fees"] },
  { id: "teacher", label: "Teacher or tutor", partyLabel: "Parent", saleCats: ["School fees", "Lessons", "Materials"], expenseCats: ["Teaching materials", "Printing", ...common], starterTasks: ["Mark attendance", "Prepare next week's lessons", "Remind parents of fees"] },
  { id: "farmer", label: "Farmer or agro", partyLabel: "Buyer", saleCats: ["Produce sold", "Livestock", "Processed goods"], expenseCats: ["Seeds & feed", "Fertilizer", "Labour", ...common], starterTasks: ["Check farm inputs", "Plan harvest dates", "Record weekly yield"] },
  { id: "freelance", label: "Freelancer or consultant", partyLabel: "Client", saleCats: ["Project", "Retainer", "Hourly work"], expenseCats: ["Software & tools", "Training", ...common], starterTasks: ["Send pending invoices", "Review this month's income", "Book new leads"] },
  { id: "other", label: "Something else", partyLabel: "Customer", saleCats: ["Sales", "Services", "Other income"], expenseCats: common, starterTasks: ["Record today's money in and out", "Check who owes you"] },
];

export const getProfession = (id?: string) => PROFESSIONS.find((p) => p.id === id) ?? PROFESSIONS[PROFESSIONS.length - 1];

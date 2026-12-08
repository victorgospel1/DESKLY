import DataPage from "@/components/DataPage";
import { expenseRows } from "@/lib/data";

export default function Page() {
  return (
    <DataPage
      title="Expenses"
      subtitle="Money going out of the business."
      addLabel="Add expense"
      initial={expenseRows}
      columns={[
        { key: "date", label: "Date" },
        { key: "item", label: "What for" },
        { key: "category", label: "Category" },
        { key: "amount", label: "Amount", money: true },
      ]}
      fields={[
        { key: "item", label: "What was it for" },
        { key: "category", label: "Category" },
        { key: "amount", label: "Amount (₦)", type: "number" },
      ]}
    />
  );
}

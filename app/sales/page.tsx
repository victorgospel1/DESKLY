import DataPage from "@/components/DataPage";
import { salesRows } from "@/lib/data";

export default function Page() {
  return (
    <DataPage
      title="Sales"
      subtitle="Every sale you record, cash or on credit."
      addLabel="Add sale"
      initial={salesRows}
      columns={[
        { key: "date", label: "Date" },
        { key: "item", label: "Item" },
        { key: "customer", label: "Customer" },
        { key: "method", label: "Paid by" },
        { key: "amount", label: "Amount", money: true },
      ]}
      fields={[
        { key: "item", label: "Item sold" },
        { key: "customer", label: "Customer" },
        { key: "method", label: "Paid by (Cash, Transfer, Credit)" },
        { key: "amount", label: "Amount (₦)", type: "number" },
      ]}
    />
  );
}

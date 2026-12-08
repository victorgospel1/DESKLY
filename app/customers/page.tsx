import DataPage from "@/components/DataPage";
import { customerRows } from "@/lib/data";

export default function Page() {
  return (
    <DataPage
      title="Customers & Debts"
      subtitle="Who you sell to and who owes you."
      addLabel="Add customer"
      initial={customerRows}
      columns={[
        { key: "name", label: "Name" },
        { key: "phone", label: "Phone" },
        { key: "owes", label: "Owes you", money: true },
      ]}
      fields={[
        { key: "name", label: "Name" },
        { key: "phone", label: "Phone" },
        { key: "owes", label: "Amount owed (₦)", type: "number" },
      ]}
    />
  );
}

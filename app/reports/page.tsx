import Topbar from "@/components/Topbar";
import { monthlyExpenses, monthlySales, months } from "@/lib/data";

export default function Page() {
  return (
    <div className="p-5 sm:p-8">
      <Topbar title="Reports" subtitle="Month-by-month sales, expenses and profit (₦ thousands)." />
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
              <th className="px-5 py-3">Month</th>
              <th className="px-5 py-3 text-right">Sales</th>
              <th className="px-5 py-3 text-right">Expenses</th>
              <th className="px-5 py-3 text-right">Profit</th>
            </tr>
          </thead>
          <tbody>
            {months.map((m, i) => (
              <tr key={m} className="border-b border-line last:border-0">
                <td className="px-5 py-3">{m}</td>
                <td className="px-5 py-3 text-right">{monthlySales[i]}K</td>
                <td className="px-5 py-3 text-right">{monthlyExpenses[i]}K</td>
                <td className="px-5 py-3 text-right font-semibold text-up">{monthlySales[i] - monthlyExpenses[i]}K</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

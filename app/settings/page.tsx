import Topbar from "@/components/Topbar";

export default function Page() {
  return (
    <div className="p-5 sm:p-8">
      <Topbar title="Settings" subtitle="Your shop and account." />
      <div className="card mt-6 max-w-lg space-y-4 p-5">
        <label className="block text-sm font-semibold">
          Business name
          <input className="field mt-1 font-normal" defaultValue="Nexbyte Store" />
        </label>
        <label className="block text-sm font-semibold">
          Currency
          <select className="field mt-1 font-normal" defaultValue="NGN">
            <option value="NGN">Naira (₦)</option>
            <option value="GHS">Cedi (GH₵)</option>
            <option value="KES">Shilling (KSh)</option>
          </select>
        </label>
        <button className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">Save changes</button>
      </div>
    </div>
  );
}

import { useEffect, useState, type FormEvent } from "react";
import { ArrowDownLeft, ArrowUpRight, Plus, Search, TrendingUp, Wallet, X } from "lucide-react";
import { financeService } from "../services/finance.service";
import { FinanceIllustration } from "../components/Illustrations";
import type { FinanceStats, FinanceTransaction } from "../types";

export default function FinancePage() {
  const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
  const [stats, setStats] = useState<FinanceStats | null>(null);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [type, setType] = useState<"income" | "expense">("income");
  const [category, setCategory] = useState("Sales");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const load = () => {
    financeService.listTransactions().then(setTransactions).catch(() => {});
    financeService.getStats().then(setStats).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    await financeService.createTransaction({
      type,
      category,
      amount: Number(amount),
      description,
    });
    setAmount("");
    setDescription("");
    setIsModalOpen(false);
    load();
  }

  const fmt = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

  const filtered = search.trim()
    ? transactions.filter(
        (tx) =>
          tx.category.toLowerCase().includes(search.toLowerCase()) ||
          tx.description.toLowerCase().includes(search.toLowerCase()) ||
          tx.type.toLowerCase().includes(search.toLowerCase())
      )
    : transactions;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header Banner with Finance SVG */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#eef0fd] text-[#4353e8] text-[11px] font-semibold mb-2">
              <Wallet className="w-3.5 h-3.5" />
              Cashflow Ledger
            </span>
            <h2 className="text-2xl font-bold text-slate-800">Finance &amp; Cashflow</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Monitor company income, operating expenses, and synced payroll disbursements.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
              <span className="text-slate-500">Income:</span>
              <span className="font-bold text-slate-800">{fmt(stats?.totalIncome ?? 0)}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <ArrowUpRight className="w-4 h-4 text-rose-500" />
              <span className="text-slate-500">Expense:</span>
              <span className="font-bold text-slate-800">{fmt(stats?.totalExpense ?? 0)}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <TrendingUp className="w-4 h-4 text-[#4353e8]" />
              <span className="text-slate-500">Net Balance:</span>
              <span className="font-bold text-slate-800">{fmt(stats?.balance ?? 0)}</span>
            </div>
          </div>
        </div>

        <FinanceIllustration className="w-48 h-32 shrink-0" />
      </div>

      {/* Transactions Table Card */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-800">Cashflow Transactions</h3>
          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search category or notes..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-[#4353e8]"
              />
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-xs transition shrink-0"
            >
              <Plus className="w-4 h-4" />
              Record Transaction
            </button>
          </div>
        </div>

        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-100 text-xs">
            <tr>
              <th className="py-3.5 px-5">Date</th>
              <th className="py-3.5 px-4">Type</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Description</th>
              <th className="py-3.5 px-5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((tx) => (
              <tr key={tx.id} className="hover:bg-[#f8f9fd] transition">
                <td className="py-3.5 px-5 text-slate-500 text-xs">{tx.date}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                      tx.type === "income" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                    }`}
                  >
                    {tx.type === "income" ? (
                      <ArrowDownLeft className="w-3 h-3" />
                    ) : (
                      <ArrowUpRight className="w-3 h-3" />
                    )}
                    {tx.type}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <span className="px-2.5 py-1 rounded-full bg-[#eef0fd] text-[#4353e8] text-xs font-medium">
                    {tx.category}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-slate-600">{tx.description || "—"}</td>
                <td
                  className={`py-3.5 px-5 text-right font-bold ${
                    tx.type === "income" ? "text-emerald-600" : "text-slate-800"
                  }`}
                >
                  {tx.type === "income" ? "+" : "-"} {fmt(tx.amount)}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="p-10 text-center space-y-3">
                  <p className="text-xs text-slate-400">
                    {transactions.length === 0
                      ? "No transactions recorded yet."
                      : "No transactions match your search."}
                  </p>
                  {transactions.length === 0 && (
                    <button
                      onClick={() => setIsModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold transition"
                    >
                      <Plus className="w-4 h-4" />
                      Record First Transaction
                    </button>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Form Record Transaction */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-100 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#4353e8]" />
                Record New Transaction
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as "income" | "expense")}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  >
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Category</label>
                  <input
                    placeholder="e.g. Sales, Rent, Utilities"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Amount (Rp)</label>
                <input
                  type="number"
                  placeholder="0"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Description</label>
                <input
                  placeholder="Optional notes..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-xs transition"
                >
                  Save Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

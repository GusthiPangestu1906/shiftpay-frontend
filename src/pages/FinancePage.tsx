import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Banknote, CheckCircle2, Plus, Search, ShieldCheck, Trash2, TrendingUp, Wallet, X } from "lucide-react";
import { financeService } from "../services/finance.service";
import { FinanceIllustration } from "../components/Illustrations";
import type { FinanceStats, FinanceTarget, FinanceTransaction } from "../types";

export default function FinancePage() {
  const navigate = useNavigate();
  const [targets, setTargets] = useState<FinanceTarget[]>([]);
  const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
  const [stats, setStats] = useState<FinanceStats | null>(null);
  const [search, setSearch] = useState("");
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [error, setError] = useState("");

  const today = new Date().toISOString().slice(0, 10);
  const [title, setTitle] = useState("Monthly Payroll Budget");
  const [startDate, setStartDate] = useState(today.slice(0, 8) + "01");
  const [endDate, setEndDate] = useState(today);
  const [amount, setAmount] = useState("25000000");
  const [description, setDescription] = useState("");

  const load = () => {
    financeService.listTargets().then(setTargets).catch(() => {});
    financeService.listTransactions().then(setTransactions).catch(() => {});
    financeService.getStats().then(setStats).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  async function handleSaveBudget(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await financeService.createTarget({
        title,
        type: "payroll-budget",
        amount: Number(amount),
        startDate,
        endDate,
        description,
      });
      setDescription("");
      setIsBudgetModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save budget cap");
    }
  }

  async function handleDeleteTarget(id: number) {
    await financeService.deleteTarget(id);
    load();
  }

  const fmt = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

  const activeBudget = stats?.activeBudgetAmount ?? 0;
  const committed = stats?.committedPayroll ?? 0;
  const remaining = stats?.budgetRemaining ?? 0;
  const usedPct = stats?.budgetUsedPercent ?? 0;
  const isOverBudget = activeBudget > 0 && committed > activeBudget;
  const isNearLimit = activeBudget > 0 && !isOverBudget && usedPct >= 80;

  const filtered = search.trim()
    ? transactions.filter(
        (tx) =>
          tx.category.toLowerCase().includes(search.toLowerCase()) ||
          tx.description.toLowerCase().includes(search.toLowerCase()) ||
          tx.date.toLowerCase().includes(search.toLowerCase())
      )
    : transactions;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#eef0fd] text-[#4353e8] text-[11px] font-semibold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              Payroll Cost Control
            </span>
            <h2 className="text-2xl font-bold text-slate-800">Payroll Budget &amp; Disbursements</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Set monthly payroll budget caps, monitor committed Draft + Paid salaries, and audit synced payouts.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <Wallet className="w-4 h-4 text-[#4353e8]" />
              <span className="text-slate-500">Active Budget:</span>
              <span className="font-bold text-slate-800">
                {activeBudget > 0 ? fmt(activeBudget) : "Not Set"}
              </span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <Banknote className="w-4 h-4 text-amber-500" />
              <span className="text-slate-500">Committed Payroll:</span>
              <span className="font-bold text-slate-800">{fmt(committed)}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <TrendingUp className={`w-4 h-4 ${isOverBudget ? "text-rose-500" : "text-emerald-600"}`} />
              <span className="text-slate-500">Remaining:</span>
              <span className={`font-bold ${isOverBudget ? "text-rose-600" : "text-slate-800"}`}>
                {activeBudget > 0 ? fmt(remaining) : "—"}
              </span>
            </div>
          </div>
        </div>

        <FinanceIllustration className="w-48 h-32 shrink-0" />
      </div>

      {/* Payroll Budget Guardrail Card */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              {activeBudget > 0 ? stats?.activeBudgetTitle || "Active Payroll Budget" : "Payroll Budget Guardrail"}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Compares company-wide Draft + Paid payroll records against your active budget cap.
            </p>
          </div>
          <button
            onClick={() => {
              setError("");
              setIsBudgetModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-xs transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            Set Payroll Budget
          </button>
        </div>

        {activeBudget > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">
                {fmt(committed)} used of {fmt(activeBudget)} ({usedPct}%)
              </span>
              {isOverBudget ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" /> Over Budget
                </span>
              ) : isNearLimit ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" /> Near Limit
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> On Track
                </span>
              )}
            </div>

            <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  isOverBudget ? "bg-rose-500" : isNearLimit ? "bg-amber-500" : "bg-[#4353e8]"
                }`}
                style={{ width: `${Math.min(100, Math.max(0, usedPct))}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3.5 rounded-xl bg-[#f5f7fc]">
                <p className="text-[11px] text-slate-400">Paid Disbursed</p>
                <p className="text-sm font-bold text-emerald-600 mt-0.5">{fmt(stats?.totalPaidPayroll ?? 0)}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#f5f7fc]">
                <p className="text-[11px] text-slate-400">Pending Draft Payrolls</p>
                <p className="text-sm font-bold text-amber-600 mt-0.5">{fmt(stats?.totalDraftPayroll ?? 0)}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#f5f7fc]">
                <p className="text-[11px] text-slate-400">Active Budget Cap</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">{fmt(activeBudget)}</p>
              </div>
            </div>

            {targets.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Saved Budget Caps</p>
                <div className="divide-y divide-slate-100">
                  {targets.map((t, idx) => (
                    <div key={t.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            idx === 0 ? "bg-[#eef0fd] text-[#4353e8]" : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {idx === 0 ? "Active" : "History"}
                        </span>
                        <div className="truncate">
                          <span className="font-semibold text-slate-800">{t.title}</span>
                          <span className="text-slate-400 ml-2">
                            ({t.startDate} – {t.endDate})
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-bold text-slate-800">{fmt(t.amount)}</span>
                        <button
                          onClick={() => handleDeleteTarget(t.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          title="Delete budget cap"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-[#f5f7fc] text-center space-y-2">
            <p className="text-xs text-slate-500">
              No payroll budget cap set yet. Set a monthly payroll limit to guard against overtime overspending.
            </p>
          </div>
        )}
      </div>

      {/* Synced Payroll Disbursements Table */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-800">Synced Payroll Disbursements</h3>
          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee or date..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-[#4353e8]"
              />
            </div>
            <button
              onClick={() => navigate("/payroll")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#eef0fd] hover:bg-[#4353e8] text-[#4353e8] hover:text-white text-xs font-semibold transition shrink-0"
            >
              <Banknote className="w-4 h-4" />
              Go to Payroll
            </button>
          </div>
        </div>

        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-100 text-xs">
            <tr>
              <th className="py-3.5 px-5">Date</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Disbursement Notes</th>
              <th className="py-3.5 px-5 text-right">Amount Paid</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((tx) => (
              <tr key={tx.id} className="hover:bg-[#f8f9fd] transition">
                <td className="py-3.5 px-5 text-slate-500 text-xs">{tx.date}</td>
                <td className="py-3.5 px-4">
                  <span className="px-2.5 py-1 rounded-full bg-[#eef0fd] text-[#4353e8] text-xs font-medium">
                    {tx.category}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-slate-600">{tx.description || "—"}</td>
                <td className="py-3.5 px-5 text-right font-bold text-slate-800">
                  {fmt(tx.amount)}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="p-10 text-center space-y-3">
                  <p className="text-xs text-slate-400">
                    {transactions.length === 0
                      ? "No salary disbursements yet. Pay a Draft payroll to sync it automatically here."
                      : "No disbursements match your search."}
                  </p>
                  {transactions.length === 0 && (
                    <button
                      onClick={() => navigate("/payroll")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold transition"
                    >
                      <Banknote className="w-4 h-4" />
                      Open Payroll Page
                    </button>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Set Payroll Budget */}
      {isBudgetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-100 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#4353e8]" />
                Set Payroll Budget Cap
              </h3>
              <button
                type="button"
                onClick={() => setIsBudgetModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBudget} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Budget Title</label>
                <input
                  placeholder="e.g. Monthly Payroll Budget - Dec"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Period Start</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Period End</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Budget Cap (Rp)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Notes</label>
                <input
                  placeholder="Optional budget notes..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsBudgetModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-xs transition"
                >
                  Save Budget Cap
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

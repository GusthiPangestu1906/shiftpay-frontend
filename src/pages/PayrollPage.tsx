import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Banknote, Calculator, CheckCircle2, Clock, Printer, RefreshCw, Search, UserPlus, Wallet, X } from "lucide-react";
import { employeeService } from "../services/employee.service";
import { payrollService } from "../services/payroll.service";
import { authService } from "../services/auth.service";
import { EmployeeAvatar, PayrollIllustration } from "../components/Illustrations";
import type { Employee, PayrollRecord, WorkSummary } from "../types";

export default function PayrollPage() {
  const navigate = useNavigate();
  const [permissions, setPermissions] = useState<string[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [payrolls, setPayrolls] = useState<PayrollRecord[]>([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState("");

  const today = new Date().toISOString().slice(0, 10);
  const [selectedId, setSelectedId] = useState<number>(0);
  const [periodStart, setPeriodStart] = useState(today.slice(0, 8) + "01");
  const [periodEnd, setPeriodEnd] = useState(today);
  const [regularHours, setRegularHours] = useState("0");
  const [overtimeHours, setOvertimeHours] = useState("0");
  const [deductions, setDeductions] = useState("0");
  const [workSummary, setWorkSummary] = useState<WorkSummary | null>(null);
  const [syncingHours, setSyncingHours] = useState(false);

  const load = () => {
    authService.me().then((res) => setPermissions(res.user.permissions ?? [])).catch(() => {});
    employeeService.list().then((list) => {
      setEmployees(list);
      if (list.length > 0 && selectedId === 0) setSelectedId(list[0].id);
    }).catch(() => {});
    payrollService.list().then(setPayrolls).catch(() => {});
  };

  const canCalculate = permissions.includes("payroll:calculate");
  const canPay = permissions.includes("payroll:pay");

  useEffect(() => { load(); }, []);

  const syncAttendanceHours = useCallback(async (empId: number, start: string, end: string) => {
    if (!empId || !start || !end) return;
    setSyncingHours(true);
    try {
      const summary = await payrollService.workSummary(empId, start, end);
      setWorkSummary(summary);
      setRegularHours(String(summary.regularHours));
      setOvertimeHours(String(summary.overtimeHours));
    } catch {
      setWorkSummary(null);
    } finally {
      setSyncingHours(false);
    }
  }, []);

  useEffect(() => {
    if (isModalOpen && selectedId > 0 && periodStart && periodEnd) {
      syncAttendanceHours(selectedId, periodStart, periodEnd);
    }
  }, [isModalOpen, selectedId, periodStart, periodEnd, syncAttendanceHours]);

  function openCalculateModal() {
    setError("");
    setDeductions("0");
    setIsModalOpen(true);
  }

  async function handleCalculate(e: FormEvent) {
    e.preventDefault();
    setError("");
    const emp = employees.find((x) => x.id === selectedId);
    if (!emp) return;

    try {
      await payrollService.calculate({
        employeeId: emp.id,
        employeeName: emp.name,
        periodStart,
        periodEnd,
        regularHours: Number(regularHours),
        overtimeHours: Number(overtimeHours),
        hourlyRate: emp.hourlyRate,
        overtimeRate: emp.overtimeRate,
        deductions: Number(deductions),
      });
      setIsModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to calculate salary");
    }
  }

  async function handlePay(id: number) {
    setError("");
    try {
      await payrollService.markAsPaid(id);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to mark payroll as paid");
    }
  }

  const selectedEmp = employees.find((e) => e.id === selectedId);
  const estimatedNet = selectedEmp
    ? Math.max(
        0,
        Number(regularHours) * selectedEmp.hourlyRate +
          Number(overtimeHours) * selectedEmp.overtimeRate -
          Number(deductions)
      )
    : 0;

  const draftCount = payrolls.filter((p) => p.status === "Draft").length;
  const totalPaid = payrolls.filter((p) => p.status === "Paid").reduce((s, p) => s + p.netSalary, 0);

  const filtered = search.trim()
    ? payrolls.filter(
        (p) =>
          p.employeeName.toLowerCase().includes(search.toLowerCase()) ||
          p.status.toLowerCase().includes(search.toLowerCase())
      )
    : payrolls;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header Banner with Payroll SVG */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#eef0fd] text-[#4353e8] text-[11px] font-semibold mb-2">
              <Banknote className="w-3.5 h-3.5" />
              Payroll Engine
            </span>
            <h2 className="text-2xl font-bold text-slate-800">Payroll &amp; Payslips</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Auto-sync employee work hours from Attendance and track payouts against your Payroll Budget.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <Banknote className="w-4 h-4 text-[#4353e8]" />
              <span className="text-slate-500">Total Records:</span>
              <span className="font-bold text-slate-800">{payrolls.length} Payslips</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <CheckCircle2 className="w-4 h-4 text-amber-500" />
              <span className="text-slate-500">Pending Drafts:</span>
              <span className="font-bold text-slate-800">{draftCount} Drafts</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <Wallet className="w-4 h-4 text-emerald-600" />
              <span className="text-slate-500">Total Disbursed:</span>
              <span className="font-bold text-slate-800">Rp {totalPaid.toLocaleString("id-ID")}</span>
            </div>
          </div>
        </div>

        <PayrollIllustration className="w-48 h-32 shrink-0" />
      </div>

      {error && !isModalOpen && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Payroll Directory Table */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-800">Payroll Records</h3>
          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee or status..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-[#4353e8]"
              />
            </div>
            {canCalculate && (
              <button
                disabled={employees.length === 0}
                onClick={openCalculateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-xs transition shrink-0 disabled:opacity-40"
              >
                <Calculator className="w-4 h-4" />
                Calculate Salary
              </button>
            )}
          </div>
        </div>

        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-100 text-xs">
            <tr>
              <th className="py-3.5 px-5">Employee</th>
              <th className="py-3.5 px-4">Period</th>
              <th className="py-3.5 px-4">Regular + Overtime</th>
              <th className="py-3.5 px-4">Net Salary</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#f8f9fd] transition">
                <td className="py-3.5 px-5">
                  <div className="flex items-center gap-3">
                    <EmployeeAvatar name={p.employeeName} id={p.employeeId} size="sm" />
                    <div>
                      <p className="font-semibold text-slate-800">{p.employeeName}</p>
                      <p className="text-[11px] text-slate-400">Payroll #{p.id}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4 text-slate-500 text-xs">
                  {p.periodStart} to {p.periodEnd}
                </td>
                <td className="py-3.5 px-4 text-slate-600 text-xs">
                  Rp {p.regularPay.toLocaleString("id-ID")} + Rp {p.overtimePay.toLocaleString("id-ID")}
                </td>
                <td className="py-3.5 px-4 font-bold text-emerald-600">
                  Rp {p.netSalary.toLocaleString("id-ID")}
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      p.status === "Paid" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="py-3.5 px-5 text-right space-x-2">
                  {p.status !== "Paid" && (
                    canPay ? (
                      <button
                        onClick={() => handlePay(p.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#eef0fd] hover:bg-[#4353e8] text-[#4353e8] hover:text-white text-xs font-semibold transition"
                      >
                        Pay &amp; Sync
                      </button>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 rounded-md bg-slate-100 text-slate-500 text-[11px] font-medium">
                        Awaiting Payment
                      </span>
                    )
                  )}
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-medium transition"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="p-10 text-center space-y-3">
                  <p className="text-xs text-slate-400">
                    {employees.length === 0
                      ? "Add employees first before calculating payroll."
                      : "No payroll records yet."}
                  </p>
                  {employees.length === 0 ? (
                    <button
                      onClick={() => navigate("/employees")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold transition"
                    >
                      <UserPlus className="w-4 h-4" />
                      Add First Employee
                    </button>
                  ) : (
                    <button
                      onClick={openCalculateModal}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold transition"
                    >
                      <Calculator className="w-4 h-4" />
                      Calculate First Salary
                    </button>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Form Calculate Salary */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-100 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#4353e8]" />
                Calculate Employee Salary
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCalculate} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Employee</label>
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} — Rp {e.hourlyRate.toLocaleString("id-ID")}/hr
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Period Start</label>
                  <input
                    type="date"
                    required
                    value={periodStart}
                    onChange={(e) => setPeriodStart(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Period End</label>
                  <input
                    type="date"
                    required
                    value={periodEnd}
                    onChange={(e) => setPeriodEnd(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
              </div>

              {/* Attendance Sync Status */}
              <div
                className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                  workSummary && workSummary.completedShifts > 0
                    ? "bg-emerald-50/70 border-emerald-200 text-emerald-700"
                    : "bg-slate-50 border-slate-200 text-slate-600"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>
                    {syncingHours
                      ? "Syncing hours from Attendance..."
                      : workSummary && workSummary.completedShifts > 0
                      ? `Synced from ${workSummary.completedShifts} completed shift(s)${
                          (workSummary.totalTasks ?? 0) > 0
                            ? ` · ${workSummary.completedTasks ?? 0}/${workSummary.totalTasks} daily tasks done`
                            : ""
                        }${
                          workSummary.openShifts > 0 ? ` · ${workSummary.openShifts} active shift not clocked out` : ""
                        }`
                      : workSummary && (workSummary.totalTasks ?? 0) > 0
                      ? `No completed shifts yet (${workSummary.completedTasks ?? 0}/${workSummary.totalTasks} daily tasks logged) — enter hours manually.`
                      : "No completed attendance shifts in this period — enter hours manually."}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={syncingHours}
                  onClick={() => syncAttendanceHours(selectedId, periodStart, periodEnd)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-[#4353e8] hover:bg-indigo-50 shrink-0 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3 h-3 ${syncingHours ? "animate-spin" : ""}`} />
                  Sync
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Regular Hours</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={regularHours}
                    onChange={(e) => setRegularHours(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Overtime Hours</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={overtimeHours}
                    onChange={(e) => setOvertimeHours(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Deductions (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={deductions}
                    onChange={(e) => setDeductions(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#f5f7fc] border border-slate-100 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Estimated Net Salary</span>
                <span className="text-base font-bold text-[#4353e8]">
                  Rp {estimatedNet.toLocaleString("id-ID")}
                </span>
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
                  Generate Draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

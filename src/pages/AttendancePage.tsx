import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileEdit,
  Lock,
  LogIn,
  LogOut as LogOutIcon,
  Search,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { attendanceService } from "../services/attendance.service";
import { employeeService } from "../services/employee.service";
import { AttendanceIllustration } from "../components/Illustrations";
import AttendanceLogsTable from "../components/attendance/AttendanceLogsTable";
import CorrectionRequestsTable from "../components/attendance/CorrectionRequestsTable";
import CorrectionRequestModal from "../components/attendance/CorrectionRequestModal";
import type { AttendanceCorrection, Employee, WorkLog } from "../types";

export default function AttendancePage() {
  const navigate = useNavigate();
  const { user, hasPermission, hasAnyPermission } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [corrections, setCorrections] = useState<AttendanceCorrection[]>([]);
  const [activeTab, setActiveTab] = useState<"logs" | "corrections">("logs");
  const [filterEmpId, setFilterEmpId] = useState<number>(0);
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState<{ text: string; isError?: boolean } | null>(null);
  const [isCorrOpen, setIsCorrOpen] = useState(false);

  const canManageAll = hasAnyPermission("employees:manage", "payroll:calculate");
  const canReviewCorrections = hasPermission("employees:manage");
  const hasEmployeeProfile = Boolean(user?.employeeId && user.employeeId > 0);

  const load = useCallback(async () => {
    try {
      const [empList, logList, corrList] = await Promise.all([
        employeeService.list(),
        attendanceService.list(),
        attendanceService.listCorrections(),
      ]);
      setEmployees(empList);
      setLogs(logList);
      setCorrections(corrList);
    } catch (err) {
      setMsg({
        text: err instanceof Error ? err.message : "Failed to load attendance data.",
        isError: true,
      });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleClockAction(action: () => Promise<unknown>, successText: string, fallbackError: string) {
    setMsg(null);
    try {
      await action();
      setMsg({ text: successText });
      await load();
    } catch (err) {
      setMsg({ text: err instanceof Error ? err.message : fallbackError, isError: true });
    }
  }

  async function handleRequestCorrection(payload: Parameters<typeof attendanceService.requestCorrection>[0]) {
    await attendanceService.requestCorrection(payload);
    setIsCorrOpen(false);
    setActiveTab("corrections");
    setMsg({ text: "Attendance correction request submitted for Admin/HR review." });
    await load();
  }

  async function handleReview(id: number, approve: boolean) {
    setMsg(null);
    try {
      await attendanceService.reviewCorrection(
        id,
        approve,
        approve ? "Approved by manager" : "Rejected by manager"
      );
      setMsg({
        text: approve ? "Correction approved and attendance log updated." : "Correction request rejected.",
      });
      await load();
    } catch (err) {
      setMsg({ text: err instanceof Error ? err.message : "Failed to review correction", isError: true });
    }
  }

  const getEmployee = (id: number) => employees.find((e) => e.id === id);

  const activeCount = logs.filter((l) => !l.clockOut).length;
  const lateCount = logs.filter((l) => l.isLate).length;
  const pendingCorrections = corrections.filter((c) => c.status === "Pending").length;

  const query = search.trim().toLowerCase();
  const matchesFilter = (employeeId: number, date: string, extraText = "") => {
    if (canManageAll && filterEmpId > 0 && employeeId !== filterEmpId) return false;
    if (!query) return true;
    const empName = getEmployee(employeeId)?.name.toLowerCase() ?? "";
    return empName.includes(query) || date.includes(query) || extraText.toLowerCase().includes(query);
  };

  const filteredLogs = logs.filter((log) => matchesFilter(log.employeeId, log.date));
  const filteredCorrections = corrections.filter((c) => matchesFilter(c.employeeId, c.date, c.reason));

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#eef0fd] text-[#4353e8] text-[11px] font-semibold mb-2">
              <Clock className="w-3.5 h-3.5" />
              Strict Self-Only Attendance
            </span>
            <h2 className="text-2xl font-bold text-slate-800">Attendance &amp; Work Hours</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Employees clock in/out from their own accounts; late arrivals and missed punches are tracked with schedule rules.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <CheckCircle2 className="w-4 h-4 text-[#4353e8]" />
              <span className="text-slate-500">Total Logs:</span>
              <span className="font-bold text-slate-800">{logs.length} Records</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <Timer className="w-4 h-4 text-emerald-600" />
              <span className="text-slate-500">Active Shifts:</span>
              <span className="font-bold text-slate-800">{activeCount} Working</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span className="text-slate-500">Late Logs:</span>
              <span className="font-bold text-slate-800">{lateCount} Late</span>
            </div>
          </div>
        </div>

        <AttendanceIllustration className="w-48 h-32 shrink-0" />
      </div>

      <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {hasEmployeeProfile ? (
              <>
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#f5f7fc] border border-slate-200 text-xs font-semibold text-slate-700">
                  <Lock className="w-3.5 h-3.5 text-[#4353e8]" />
                  {user?.name}
                </div>
                <button
                  onClick={() =>
                    void handleClockAction(
                      () => attendanceService.clockIn(),
                      "Clock-in recorded successfully.",
                      "Failed to clock in"
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-xs transition"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Clock-In
                </button>
                <button
                  onClick={() =>
                    void handleClockAction(
                      () => attendanceService.clockOut(),
                      "Clock-out recorded successfully.",
                      "Failed to clock out"
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-white font-semibold text-xs shadow-xs transition"
                >
                  <LogOutIcon className="w-3.5 h-3.5" />
                  Clock-Out
                </button>
                <button
                  onClick={() => setIsCorrOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#eef0fd] hover:bg-indigo-100 text-[#4353e8] font-semibold text-xs transition"
                >
                  <FileEdit className="w-3.5 h-3.5" />
                  Request Correction
                </button>
              </>
            ) : (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#eef0fd] text-[#4353e8] text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                Monitor &amp; Approval Mode (Self-Only Attendance Enforced)
              </div>
            )}

            {msg && (
              <span className={`text-xs font-medium ${msg.isError ? "text-rose-600" : "text-emerald-600"}`}>
                {msg.text}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {canManageAll && employees.length > 0 && (
              <select
                value={filterEmpId}
                onChange={(e) => setFilterEmpId(Number(e.target.value))}
                className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#4353e8]"
              >
                <option value={0}>All Employees</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            )}
            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee or date..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-[#4353e8]"
              />
            </div>
          </div>
        </div>

        <div className="px-4 pt-3 border-b border-slate-100 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("logs")}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition ${
              activeTab === "logs"
                ? "border-[#4353e8] text-[#4353e8]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Attendance Logs ({filteredLogs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("corrections")}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 ${
              activeTab === "corrections"
                ? "border-[#4353e8] text-[#4353e8]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Correction Requests
            {pendingCorrections > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold">
                {pendingCorrections}
              </span>
            )}
          </button>
        </div>

        {activeTab === "logs" ? (
          <AttendanceLogsTable
            logs={filteredLogs}
            employeesCount={employees.length}
            canManageAll={canManageAll}
            getEmployee={getEmployee}
            onAddEmployee={() => navigate("/employees")}
          />
        ) : (
          <CorrectionRequestsTable
            corrections={filteredCorrections}
            canReviewCorrections={canReviewCorrections}
            currentEmployeeId={user?.employeeId}
            getEmployee={getEmployee}
            onReview={(id, approve) => void handleReview(id, approve)}
          />
        )}
      </div>

      {isCorrOpen && (
        <CorrectionRequestModal
          onClose={() => setIsCorrOpen(false)}
          onSubmit={handleRequestCorrection}
        />
      )}
    </div>
  );
}

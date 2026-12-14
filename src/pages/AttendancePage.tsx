import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, LogIn, LogOut as LogOutIcon, Search, CheckCircle2, Timer, UserPlus, Lock } from "lucide-react";
import { attendanceService } from "../services/attendance.service";
import { authService } from "../services/auth.service";
import { employeeService } from "../services/employee.service";
import { AttendanceIllustration, EmployeeAvatar } from "../components/Illustrations";
import type { Employee, User, WorkLog } from "../types";

export default function AttendancePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [selectedId, setSelectedId] = useState<number>(0);
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  const canManageAll = Boolean(user?.permissions?.includes("employees:manage"));

  const load = () => {
    authService.me().then((res) => {
      setUser(res.user);
      if (res.user.employeeId && !res.user.permissions?.includes("employees:manage")) {
        setSelectedId(res.user.employeeId);
      }
    }).catch(() => {});

    employeeService.list().then((list) => {
      setEmployees(list);
      if (list.length > 0 && selectedId === 0) setSelectedId(list[0].id);
    }).catch(() => {});

    attendanceService.list().then(setLogs).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  async function handleClockIn() {
    setMsg(null);
    try {
      await attendanceService.clockIn(selectedId);
      setMsg({ text: "Clock-in recorded successfully." });
      load();
    } catch (err) {
      setMsg({ text: err instanceof Error ? err.message : "Failed to clock in", isError: true });
    }
  }

  async function handleClockOut() {
    setMsg(null);
    try {
      const emp = employees.find((e) => e.id === selectedId);
      await attendanceService.clockOut(selectedId, emp?.dailyWorkHours ?? 8);
      setMsg({ text: "Clock-out recorded successfully." });
      load();
    } catch (err) {
      setMsg({ text: err instanceof Error ? err.message : "Failed to clock out", isError: true });
    }
  }

  const getEmployee = (id: number) => employees.find((e) => e.id === id);

  const activeCount = logs.filter((l) => !l.clockOut).length;
  const totalOvertime = logs.reduce((s, l) => s + l.overtimeHours, 0).toFixed(1);

  const filtered = search.trim()
    ? logs.filter((log) => {
        const empName = getEmployee(log.employeeId)?.name.toLowerCase() ?? "";
        return empName.includes(search.toLowerCase()) || log.date.includes(search);
      })
    : logs;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#eef0fd] text-[#4353e8] text-[11px] font-semibold mb-2">
              <Clock className="w-3.5 h-3.5" />
              Time Tracking
            </span>
            <h2 className="text-2xl font-bold text-slate-800">Attendance &amp; Work Hours</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Record daily clock-in and clock-out times with automatic regular and overtime hour calculation.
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
              <Clock className="w-4 h-4 text-amber-500" />
              <span className="text-slate-500">Overtime Logged:</span>
              <span className="font-bold text-slate-800">{totalOvertime} hrs</span>
            </div>
          </div>
        </div>

        <AttendanceIllustration className="w-48 h-32 shrink-0" />
      </div>

      {/* Attendance Table Card */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {canManageAll ? (
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(Number(e.target.value))}
                disabled={employees.length === 0}
                className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 min-w-48 focus:outline-none focus:border-[#4353e8] disabled:opacity-50"
              >
                {employees.length === 0 ? (
                  <option value={0}>No employees available</option>
                ) : (
                  employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} — {e.position}
                    </option>
                  ))
                )}
              </select>
            ) : (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#f5f7fc] border border-slate-200 text-xs font-semibold text-slate-700">
                <Lock className="w-3.5 h-3.5 text-[#4353e8]" />
                {user?.name || "My Shift"}
              </div>
            )}

            <button
              disabled={!selectedId}
              onClick={handleClockIn}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-xs transition disabled:opacity-40"
            >
              <LogIn className="w-3.5 h-3.5" />
              Clock-In
            </button>
            <button
              disabled={!selectedId}
              onClick={handleClockOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-white font-semibold text-xs shadow-xs transition disabled:opacity-40"
            >
              <LogOutIcon className="w-3.5 h-3.5" />
              Clock-Out
            </button>

            {msg && (
              <span className={`text-xs font-medium ${msg.isError ? "text-rose-600" : "text-emerald-600"}`}>
                {msg.text}
              </span>
            )}
          </div>

          <div className="relative w-full lg:w-64">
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

        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-100 text-xs">
            <tr>
              <th className="py-3.5 px-5">Employee</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4">Clock-In</th>
              <th className="py-3.5 px-4">Clock-Out</th>
              <th className="py-3.5 px-4">Regular Hours</th>
              <th className="py-3.5 px-4">Overtime</th>
              <th className="py-3.5 px-5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((log) => {
              const emp = getEmployee(log.employeeId);
              const empName = emp?.name || `Employee #${log.employeeId}`;
              const isActive = !log.clockOut;

              return (
                <tr key={log.id} className="hover:bg-[#f8f9fd] transition">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <EmployeeAvatar name={empName} id={log.employeeId} size="sm" />
                      <div>
                        <p className="font-semibold text-slate-800">{empName}</p>
                        <p className="text-[11px] text-slate-400">{emp?.position || `ID #${log.employeeId}`}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{log.date}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-700">
                    {new Date(log.clockIn).toLocaleTimeString("en-US")}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {log.clockOut ? new Date(log.clockOut).toLocaleTimeString("en-US") : "—"}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{log.regularHours} hrs</td>
                  <td className="py-3.5 px-4 text-slate-700">{log.overtimeHours} hrs</td>
                  <td className="py-3.5 px-5 text-right">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        isActive ? "bg-emerald-50 text-emerald-600" : "bg-[#eef0fd] text-[#4353e8]"
                      }`}
                    >
                      {isActive ? "Active" : "Completed"}
                    </span>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="p-10 text-center space-y-3">
                  <p className="text-xs text-slate-400">
                    {employees.length === 0 && canManageAll
                      ? "Add employees first before recording attendance."
                      : "No attendance logs recorded yet."}
                  </p>
                  {employees.length === 0 && canManageAll && (
                    <button
                      onClick={() => navigate("/employees")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold transition"
                    >
                      <UserPlus className="w-4 h-4" />
                      Add First Employee
                    </button>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

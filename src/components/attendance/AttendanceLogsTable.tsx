import { UserPlus } from "lucide-react";
import { EmployeeAvatar } from "../Illustrations";
import { formatTime } from "../../utils/format";
import type { Employee, WorkLog } from "../../types";

interface AttendanceLogsTableProps {
  logs: WorkLog[];
  employeesCount: number;
  canManageAll: boolean;
  getEmployee: (id: number) => Employee | undefined;
  onAddEmployee: () => void;
}

export default function AttendanceLogsTable({
  logs,
  employeesCount,
  canManageAll,
  getEmployee,
  onAddEmployee,
}: AttendanceLogsTableProps) {
  return (
    <table className="w-full text-sm text-left">
      <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-100 text-xs">
        <tr>
          <th className="py-3.5 px-5">Employee</th>
          <th className="py-3.5 px-4">Date &amp; Schedule</th>
          <th className="py-3.5 px-4">Clock-In</th>
          <th className="py-3.5 px-4">Clock-Out</th>
          <th className="py-3.5 px-4">Hours (Reg / OT)</th>
          <th className="py-3.5 px-5 text-right">Punctuality &amp; Status</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {logs.map((log) => {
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
              <td className="py-3.5 px-4">
                <p className="text-xs font-medium text-slate-700">{log.date}</p>
                {log.scheduleName && <p className="text-[10px] text-slate-400">{log.scheduleName}</p>}
              </td>
              <td className="py-3.5 px-4 font-medium text-slate-700 text-xs">{formatTime(log.clockIn)}</td>
              <td className="py-3.5 px-4 text-slate-600 text-xs">
                {log.clockOut ? formatTime(log.clockOut) : "—"}
              </td>
              <td className="py-3.5 px-4 text-slate-700 text-xs">
                {log.regularHours}h / <span className="text-amber-600 font-semibold">{log.overtimeHours}h OT</span>
              </td>
              <td className="py-3.5 px-5 text-right space-x-1.5 whitespace-nowrap">
                {log.isLate ? (
                  <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-[11px] font-semibold">
                    Late {log.lateMinutes}m
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[11px] font-semibold">
                    On Time
                  </span>
                )}
                {log.isCorrected && (
                  <span
                    title={log.correctionReason || "Approved attendance correction"}
                    className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-[11px] font-semibold"
                  >
                    Corrected
                  </span>
                )}
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                    isActive ? "bg-indigo-50 text-[#4353e8]" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {isActive ? "Active" : "Completed"}
                </span>
              </td>
            </tr>
          );
        })}
        {logs.length === 0 && (
          <tr>
            <td colSpan={6} className="p-10 text-center space-y-3">
              <p className="text-xs text-slate-400">
                {employeesCount === 0 && canManageAll
                  ? "Add employees first before tracking attendance."
                  : "No attendance logs recorded yet."}
              </p>
              {employeesCount === 0 && canManageAll && (
                <button
                  onClick={onAddEmployee}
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
  );
}

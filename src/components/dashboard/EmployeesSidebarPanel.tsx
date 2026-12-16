import { Mail, Phone } from "lucide-react";
import { EmployeeAvatar } from "../Illustrations";
import { formatCurrency } from "../../utils/format";
import type { Employee, User } from "../../types";

interface EmployeesSidebarPanelProps {
  employees: Employee[];
  myEmployee?: Employee;
  user: User | null;
  canManageEmployees: boolean;
  canManageAttendance: boolean;
  canCalcPayroll: boolean;
  onNavigate: (path: string) => void;
}

export default function EmployeesSidebarPanel({
  employees,
  myEmployee,
  user,
  canManageEmployees,
  canManageAttendance,
  canCalcPayroll,
  onNavigate,
}: EmployeesSidebarPanelProps) {
  if (!canManageEmployees && !canCalcPayroll) {
    return (
      <div>
        <h4 className="text-xs font-bold text-slate-800 mb-3">My Shift Profile</h4>
        <div className="bg-[#f8f9fd] rounded-2xl p-4 space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Role</span>
            <span className="font-semibold text-slate-800">{myEmployee?.position || user?.role}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Hourly Rate</span>
            <span className="font-semibold text-slate-800">
              {myEmployee ? `${formatCurrency(myEmployee.hourlyRate)}/hr` : "—"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Overtime Rate</span>
            <span className="font-semibold text-slate-800">
              {myEmployee ? `${formatCurrency(myEmployee.overtimeRate)}/hr` : "—"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Daily Standard</span>
            <span className="font-semibold text-slate-800">
              {myEmployee ? `${myEmployee.dailyWorkHours} hrs/day` : "—"}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-bold text-slate-800">Employees</h4>
        {canManageEmployees && (
          <button
            onClick={() => onNavigate("/employees")}
            className="px-2.5 py-0.5 rounded-md bg-slate-50 text-[11px] text-slate-500 hover:text-[#4353e8]"
          >
            View All
          </button>
        )}
      </div>
      <div className="bg-[#f8f9fd] rounded-2xl p-3 space-y-3">
        {employees.slice(0, 5).map((emp) => (
          <div key={emp.id} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <EmployeeAvatar name={emp.name} id={emp.id} size="sm" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">{emp.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{emp.position}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {canManageAttendance && (
                <button
                  onClick={() => onNavigate("/attendance")}
                  title="Attendance"
                  className="w-6 h-6 rounded-full bg-indigo-100 text-[#4353e8] flex items-center justify-center hover:bg-[#4353e8] hover:text-white transition"
                >
                  <Mail className="w-3 h-3" />
                </button>
              )}
              {canCalcPayroll && (
                <button
                  onClick={() => onNavigate("/payroll")}
                  title="Payroll"
                  className="w-6 h-6 rounded-full bg-[#4353e8] text-white flex items-center justify-center hover:bg-[#3645cf] transition"
                >
                  <Phone className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        ))}
        {employees.length === 0 && (
          <div className="text-center py-4 space-y-2">
            <p className="text-xs text-slate-400">No employees yet</p>
            {canManageEmployees && (
              <button
                onClick={() => onNavigate("/employees")}
                className="px-3 py-1.5 rounded-lg bg-[#4353e8] hover:bg-[#3645cf] text-white text-[11px] font-semibold transition"
              >
                + Add Employee
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

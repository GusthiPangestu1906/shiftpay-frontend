import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Settings,
  Bell,
  Calendar,
  Users,
  Clock,
  Banknote,
  Wallet,
  TrendingUp,
  MoreVertical,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { authService } from "../services/auth.service";
import { employeeService } from "../services/employee.service";
import { attendanceService } from "../services/attendance.service";
import { payrollService } from "../services/payroll.service";
import { financeService } from "../services/finance.service";
import { EmployeeAvatar, HeroPersonIllustration } from "../components/Illustrations";
import type { Employee, FinanceStats, PayrollRecord, User, WorkLog } from "../types";

export default function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [payrolls, setPayrolls] = useState<PayrollRecord[]>([]);
  const [stats, setStats] = useState<FinanceStats | null>(null);
  const [selectedRow, setSelectedRow] = useState<number>(0);
  const [search, setSearch] = useState("");

  const today = new Date();
  const currentDayIdx = Math.min(4, Math.max(0, today.getDay() - 1));
  const [activeDay, setActiveDay] = useState<number>(currentDayIdx);

  useEffect(() => {
    authService
      .me()
      .then((res) => {
        const currentUser = res.user;
        setUser(currentUser);
        const perms = currentUser.permissions ?? [];

        employeeService.list().then(setEmployees).catch(() => {});
        attendanceService.list().then(setLogs).catch(() => {});
        payrollService.list().then(setPayrolls).catch(() => {});

        if (perms.includes("finance:manage")) {
          financeService.getStats().then(setStats).catch(() => {});
        }
      })
      .catch(() => {});
  }, []);

  const perms = user?.permissions ?? [];
  const canManageEmployees = perms.includes("employees:manage");
  const canManageAttendance = perms.includes("attendance:manage");
  const canCalcPayroll = perms.includes("payroll:calculate");
  const canPayPayroll = perms.includes("payroll:pay");
  const canViewFinance = perms.includes("finance:manage");
  const canViewRoles = perms.includes("roles:manage");
  const isManagement = canManageEmployees || canCalcPayroll || canPayPayroll || canViewFinance;

  const fmt = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
  const draftCount = payrolls.filter((p) => p.status === "Draft").length;
  const myEmployee = employees.find((e) => e.id === user?.employeeId) ?? employees[0];

  const q = search.trim().toLowerCase();
  const filteredPayrolls = q
    ? payrolls.filter((p) => p.employeeName.toLowerCase().includes(q) || p.status.toLowerCase().includes(q))
    : payrolls;
  const filteredEmployees = q
    ? employees.filter((e) => e.name.toLowerCase().includes(q) || e.position.toLowerCase().includes(q))
    : employees;

  const managementCards = [
    ...(canManageEmployees || canCalcPayroll
      ? [
          {
            label: "Total Employees",
            sub: `${employees.length} Active`,
            icon: Users,
            bg: "bg-indigo-600",
            onClick: () => navigate(canManageEmployees ? "/employees" : "/payroll"),
          },
        ]
      : []),
    ...(canManageAttendance
      ? [
          {
            label: "Attendance Logs",
            sub: `${logs.length} Records`,
            icon: Clock,
            bg: "bg-orange-500",
            onClick: () => navigate("/attendance"),
          },
        ]
      : []),
    ...(canCalcPayroll || canPayPayroll
      ? [
          {
            label: "Draft Payrolls",
            sub: `${draftCount} Pending`,
            icon: Banknote,
            bg: "bg-rose-500",
            onClick: () => navigate("/payroll"),
          },
        ]
      : []),
    ...(canViewFinance
      ? [
          {
            label: "Payroll Expense",
            sub: fmt(stats?.payrollExpense ?? 0),
            icon: TrendingUp,
            bg: "bg-teal-500",
            onClick: () => navigate("/payroll"),
          },
          {
            label: (stats?.activeBudgetAmount ?? 0) > 0 ? "Budget Left" : "Payroll Budget",
            sub: (stats?.activeBudgetAmount ?? 0) > 0 ? fmt(stats?.budgetRemaining ?? 0) : "Not Set",
            icon: Wallet,
            bg: "bg-violet-600",
            onClick: () => navigate("/finance"),
          },
        ]
      : []),
  ];

  const staffCards = [
    {
      label: "My Shift Logs",
      sub: `${logs.length} Records`,
      icon: Clock,
      bg: "bg-orange-500",
      onClick: () => navigate("/attendance"),
    },
    {
      label: "My Payslips",
      sub: `${payrolls.length} Slips`,
      icon: Banknote,
      bg: "bg-indigo-600",
      onClick: () => {},
    },
    {
      label: "Hourly Rate",
      sub: myEmployee ? `${fmt(myEmployee.hourlyRate)}/hr` : "—",
      icon: Wallet,
      bg: "bg-teal-500",
      onClick: () => {},
    },
    {
      label: "2FA Security",
      sub: user?.isTotpEnabled ? "2FA Active" : "Standard",
      icon: ShieldCheck,
      bg: "bg-violet-600",
      onClick: () => {},
    },
  ];

  const summaryCards = user ? (isManagement ? managementCards : staffCards) : [];
  const summaryGridClass =
    summaryCards.length >= 5
      ? "lg:grid-cols-5"
      : summaryCards.length === 4
      ? "lg:grid-cols-4"
      : "lg:grid-cols-3";

  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const monthName = today.toLocaleDateString("en-US", { month: "short" });

  return (
    <div className="flex flex-col xl:flex-row min-h-full">
      {/* Center Main Column */}
      <div className="flex-1 p-6 lg:p-8 space-y-6 min-w-0">
        {/* Top Search & Role-Appropriate Quick Action */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isManagement ? "Search employee or payroll..." : "Search my payslips..."}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-100 text-sm text-slate-700 shadow-xs focus:outline-none focus:ring-2 focus:ring-[#4353e8]/20"
            />
          </div>
          {canManageEmployees ? (
            <button
              onClick={() => navigate("/employees")}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-sm transition shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add New
            </button>
          ) : canManageAttendance ? (
            <button
              onClick={() => navigate("/attendance")}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-sm transition shrink-0"
            >
              <Clock className="w-4 h-4" />
              Clock In / Out
            </button>
          ) : null}
        </div>

        {/* Hero Welcome Banner */}
        <div className="relative mt-4 rounded-2xl bg-gradient-to-r from-[#4b5ef6] via-[#4556e8] to-[#3949d6] px-6 py-6 lg:px-8 lg:py-7 text-white shadow-lg shadow-indigo-500/15 flex items-center justify-between overflow-visible">
          <div className="max-w-md z-10">
            <h2 className="text-xl lg:text-2xl font-bold mb-1.5">
              Good Morning, {user?.name || "User"}
            </h2>
            <p className="text-xs lg:text-sm text-indigo-100 leading-relaxed mb-5">
              {isManagement
                ? `You have ${employees.length} active employees and ${draftCount} pending payrolls to review today. Let's keep payroll on track.`
                : `Welcome to your ShiftPay workspace (${user?.role || "Staff"}). Track your daily shifts and view your payslip status.`}
            </p>
            {isManagement ? (
              <button
                onClick={() => navigate(canCalcPayroll ? "/payroll" : "/employees")}
                className="px-4 py-2 rounded-lg bg-white text-[#4353e8] text-xs font-bold shadow-xs hover:bg-indigo-50 transition"
              >
                Review It
              </button>
            ) : canManageAttendance ? (
              <button
                onClick={() => navigate("/attendance")}
                className="px-4 py-2 rounded-lg bg-white text-[#4353e8] text-xs font-bold shadow-xs hover:bg-indigo-50 transition"
              >
                Open Attendance
              </button>
            ) : null}
          </div>

          <div className="hidden sm:flex shrink-0 bg-white/95 rounded-2xl p-2.5 shadow-sm items-center justify-center">
            <HeroPersonIllustration className="w-44 h-32 lg:w-52 lg:h-36" />
          </div>
        </div>

        {/* RBAC-Filtered Quick Overview Cards */}
        {summaryCards.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-800">
                {isManagement ? "Quick Overview" : "My Workspace"}
              </h3>
              {isManagement && (
                <button
                  onClick={() =>
                    navigate(canViewFinance ? "/finance" : canCalcPayroll ? "/payroll" : "/attendance")
                  }
                  className="px-3 py-1 rounded-lg bg-[#4353e8] text-white text-[11px] font-semibold hover:bg-[#3645cf] transition"
                >
                  View All
                </button>
              )}
            </div>
            <div className={`grid grid-cols-2 sm:grid-cols-3 ${summaryGridClass} gap-3`}>
              {summaryCards.map(({ label, sub, icon: Icon, bg, onClick }) => (
                <button
                  key={label}
                  onClick={onClick}
                  className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition text-center flex flex-col items-center"
                >
                  <div className={`w-10 h-10 rounded-xl ${bg} text-white flex items-center justify-center mb-3 shadow-xs`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 leading-tight">{label}</span>
                  <span className="text-[11px] text-slate-400 mt-1 truncate max-w-full">{sub}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Payroll Progress / My Payslips Table */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800">
              {canCalcPayroll || canPayPayroll ? "Payroll Progress" : "My Payslips"}
            </h3>
            {(canCalcPayroll || canPayPayroll) && (
              <button
                onClick={() => navigate("/payroll")}
                className="px-3 py-1 rounded-lg bg-[#4353e8] text-white text-[11px] font-semibold hover:bg-[#3645cf] transition"
              >
                View All
              </button>
            )}
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-5 font-semibold">Employee</th>
                  <th className="py-3.5 px-4 font-semibold">Period</th>
                  <th className="py-3.5 px-4 font-semibold">Net Salary</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredPayrolls.slice(0, 6).map((p, idx) => {
                  const isActive = idx === selectedRow;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedRow(idx)}
                      className={`cursor-pointer transition ${
                        isActive ? "bg-[#4353e8] text-white" : "hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <td className="py-3.5 px-5 font-semibold">{p.employeeName}</td>
                      <td className={`py-3.5 px-4 ${isActive ? "text-indigo-100" : "text-slate-500"}`}>
                        {p.periodStart} - {p.periodEnd}
                      </td>
                      <td className="py-3.5 px-4 font-semibold">{fmt(p.netSalary)}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              p.status === "Paid"
                                ? isActive ? "bg-emerald-300" : "bg-emerald-500"
                                : isActive ? "bg-amber-300" : "bg-amber-500"
                            }`}
                          />
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <MoreVertical className={`w-4 h-4 inline ${isActive ? "text-white" : "text-slate-400"}`} />
                      </td>
                    </tr>
                  );
                })}
                {filteredPayrolls.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      {canCalcPayroll
                        ? 'No payroll records yet. Click "Review It" to calculate employee salaries.'
                        : "No payslips generated for your account yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Right White Panel */}
      <aside className="w-full xl:w-80 bg-white border-t xl:border-t-0 xl:border-l border-slate-100 p-6 space-y-6 shrink-0">
        {/* User Profile Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-slate-400">
            {(canManageEmployees || canViewRoles) && (
              <button
                onClick={() => navigate(canManageEmployees ? "/employees" : "/roles")}
                className="hover:text-[#4353e8] transition"
                title={canManageEmployees ? "Manage Employees" : "Roles & RBAC"}
              >
                <Settings className="w-4 h-4" />
              </button>
            )}
            {canManageAttendance && (
              <button onClick={() => navigate("/attendance")} className="hover:text-[#4353e8] transition" title="Attendance Logs">
                <Bell className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5 text-right">
            <div>
              <p className="text-xs font-bold text-slate-800">{user?.name || "User"}</p>
              <p className="text-[11px] text-slate-400">{user?.role || "Staff"}</p>
            </div>
            <EmployeeAvatar name={user?.name || "User"} id={user?.id ?? 0} size="md" />
          </div>
        </div>

        {/* Schedule Calendar */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold text-slate-800">Schedule Calendar</h4>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100 text-[11px] font-medium text-slate-600">
              <Calendar className="w-3 h-3 text-[#4353e8]" />
              {monthName}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5 text-center">
            {weekDays.map((day, idx) => {
              const dateNum = today.getDate() - currentDayIdx + idx;
              const isSelected = idx === activeDay;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setActiveDay(idx)}
                  className={`py-2.5 rounded-xl text-xs transition flex flex-col items-center ${
                    isSelected ? "bg-[#4353e8] text-white shadow-sm" : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <span className={`text-[10px] ${isSelected ? "text-indigo-100" : "text-slate-400"}`}>{day}</span>
                  <span className="font-bold mt-0.5">{dateNum}</span>
                  <span className="flex gap-0.5 mt-1">
                    <span className={`w-1 h-1 rounded-full ${isSelected ? "bg-amber-300" : "bg-amber-400"}`} />
                    {idx % 2 === 0 && (
                      <span className={`w-1 h-1 rounded-full ${isSelected ? "bg-emerald-300" : "bg-emerald-400"}`} />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Employees List (Management) vs My Shift Profile (Staff) */}
        {canManageEmployees || canCalcPayroll ? (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold text-slate-800">Employees</h4>
              {canManageEmployees && (
                <button
                  onClick={() => navigate("/employees")}
                  className="px-2.5 py-0.5 rounded-md bg-slate-50 text-[11px] text-slate-500 hover:text-[#4353e8]"
                >
                  View All
                </button>
              )}
            </div>
            <div className="bg-[#f8f9fd] rounded-2xl p-3 space-y-3">
              {filteredEmployees.slice(0, 5).map((emp) => (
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
                        onClick={() => navigate("/attendance")}
                        title="Attendance"
                        className="w-6 h-6 rounded-full bg-indigo-100 text-[#4353e8] flex items-center justify-center hover:bg-[#4353e8] hover:text-white transition"
                      >
                        <Mail className="w-3 h-3" />
                      </button>
                    )}
                    {canCalcPayroll && (
                      <button
                        onClick={() => navigate("/payroll")}
                        title="Payroll"
                        className="w-6 h-6 rounded-full bg-[#4353e8] text-white flex items-center justify-center hover:bg-[#3645cf] transition"
                      >
                        <Phone className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {filteredEmployees.length === 0 && (
                <div className="text-center py-4 space-y-2">
                  <p className="text-xs text-slate-400">No employees yet</p>
                  {canManageEmployees && (
                    <button
                      onClick={() => navigate("/employees")}
                      className="px-3 py-1.5 rounded-lg bg-[#4353e8] hover:bg-[#3645cf] text-white text-[11px] font-semibold transition"
                    >
                      + Add Employee
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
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
                  {myEmployee ? `${fmt(myEmployee.hourlyRate)}/hr` : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Overtime Rate</span>
                <span className="font-semibold text-slate-800">
                  {myEmployee ? `${fmt(myEmployee.overtimeRate)}/hr` : "—"}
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
        )}

        {/* Ready For Payroll (Payroll Roles) vs Quick Attendance (Staff) */}
        {canCalcPayroll || canPayPayroll ? (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold text-slate-800">Ready For Payroll</h4>
              <button
                onClick={() => navigate("/payroll")}
                className="px-2.5 py-0.5 rounded-md bg-slate-50 text-[11px] text-slate-500 hover:text-[#4353e8]"
              >
                View All
              </button>
            </div>
            {employees.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {employees.slice(0, 3).map((emp) => (
                  <div key={emp.id} className="bg-[#f8f9fd] rounded-xl p-2.5 text-center border border-slate-100/80">
                    <div className="flex justify-center mb-1.5">
                      <EmployeeAvatar name={emp.name} id={emp.id} size="sm" />
                    </div>
                    <p className="text-[11px] font-bold text-slate-800 truncate">{emp.name}</p>
                    <p className="text-[9px] text-slate-400 truncate mb-2">{emp.position}</p>
                    <button
                      onClick={() => navigate("/payroll")}
                      className="w-full py-1 rounded-md bg-[#4353e8] text-white text-[10px] font-semibold hover:bg-[#3645cf]"
                    >
                      {canPayPayroll ? "Pay Now" : "Calculate"}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#f8f9fd] rounded-2xl p-4 text-center space-y-2">
                <p className="text-xs text-slate-400">Add employees first to start calculating salaries.</p>
                {canManageEmployees && (
                  <button
                    onClick={() => navigate("/employees")}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[#4353e8] text-[11px] font-semibold hover:bg-indigo-50 transition"
                  >
                    Manage Employees
                  </button>
                )}
              </div>
            )}
          </div>
        ) : canManageAttendance ? (
          <div className="bg-[#f8f9fd] rounded-2xl p-4 text-center space-y-2.5">
            <p className="text-xs font-semibold text-slate-700">Daily Shift &amp; Backlog</p>
            <p className="text-[11px] text-slate-400">Record shift attendance or log today&apos;s project tasks.</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => navigate("/attendance")}
                className="py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold transition"
              >
                Attendance
              </button>
              <button
                onClick={() => navigate("/backlog")}
                className="py-2 rounded-xl bg-white border border-slate-200 hover:border-[#4353e8]/40 text-[#4353e8] text-xs font-semibold transition"
              >
                Backlog
              </button>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}

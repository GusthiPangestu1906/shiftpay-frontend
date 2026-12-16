import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Settings,
  Bell,
  Users,
  Clock,
  Banknote,
  Wallet,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { employeeService } from "../services/employee.service";
import { attendanceService } from "../services/attendance.service";
import { payrollService } from "../services/payroll.service";
import { financeService } from "../services/finance.service";
import { formatCurrency } from "../utils/format";
import { EmployeeAvatar, HeroPersonIllustration } from "../components/Illustrations";
import DashboardSummaryGrid, { type SummaryCardItem } from "../components/dashboard/DashboardSummaryGrid";
import PayrollProgressTable from "../components/dashboard/PayrollProgressTable";
import ScheduleCalendarPanel from "../components/dashboard/ScheduleCalendarPanel";
import EmployeesSidebarPanel from "../components/dashboard/EmployeesSidebarPanel";
import type { Employee, FinanceStats, PayrollRecord, WorkLog } from "../types";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [payrolls, setPayrolls] = useState<PayrollRecord[]>([]);
  const [stats, setStats] = useState<FinanceStats | null>(null);
  const [selectedRow, setSelectedRow] = useState<number>(0);
  const [search, setSearch] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);

  const canManageEmployees = hasPermission("employees:manage");
  const canManageAttendance = hasPermission("attendance:manage");
  const canCalcPayroll = hasPermission("payroll:calculate");
  const canPayPayroll = hasPermission("payroll:pay");
  const canViewFinance = hasPermission("finance:manage");
  const canViewRoles = hasPermission("roles:manage");
  const isManagement = canManageEmployees || canCalcPayroll || canPayPayroll || canViewFinance;

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    async function loadDashboard() {
      setLoadError(null);
      try {
        const [empList, logList, payrollList, financeStats] = await Promise.all([
          employeeService.list(),
          attendanceService.list(),
          payrollService.list(),
          canViewFinance ? financeService.getStats() : Promise.resolve(null),
        ]);
        if (cancelled) return;
        setEmployees(empList);
        setLogs(logList);
        setPayrolls(payrollList);
        setStats(financeStats);
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Failed to load dashboard data.");
        }
      }
    }

    void loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [user, canViewFinance]);

  const draftCount = payrolls.filter((p) => p.status === "Draft").length;
  const myEmployee = employees.find((e) => e.id === user?.employeeId) ?? employees[0];

  const q = search.trim().toLowerCase();
  const filteredPayrolls = q
    ? payrolls.filter((p) => p.employeeName.toLowerCase().includes(q) || p.status.toLowerCase().includes(q))
    : payrolls;
  const filteredEmployees = q
    ? employees.filter((e) => e.name.toLowerCase().includes(q) || e.position.toLowerCase().includes(q))
    : employees;

  const managementCards: SummaryCardItem[] = [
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
            sub: formatCurrency(stats?.payrollExpense ?? 0),
            icon: TrendingUp,
            bg: "bg-teal-500",
            onClick: () => navigate("/payroll"),
          },
          {
            label: (stats?.activeBudgetAmount ?? 0) > 0 ? "Budget Left" : "Payroll Budget",
            sub: (stats?.activeBudgetAmount ?? 0) > 0 ? formatCurrency(stats?.budgetRemaining ?? 0) : "Not Set",
            icon: Wallet,
            bg: "bg-violet-600",
            onClick: () => navigate("/finance"),
          },
        ]
      : []),
  ];

  const staffCards: SummaryCardItem[] = [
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
    },
    {
      label: "Hourly Rate",
      sub: myEmployee ? `${formatCurrency(myEmployee.hourlyRate)}/hr` : "—",
      icon: Wallet,
      bg: "bg-teal-500",
    },
    {
      label: "2FA Security",
      sub: user?.isTotpEnabled ? "2FA Active" : "Standard",
      icon: ShieldCheck,
      bg: "bg-violet-600",
    },
  ];

  const summaryCards = user ? (isManagement ? managementCards : staffCards) : [];

  return (
    <div className="flex flex-col xl:flex-row min-h-full">
      <div className="flex-1 p-6 lg:p-8 space-y-6 min-w-0">
        {loadError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
            {loadError}
          </div>
        )}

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

        <DashboardSummaryGrid
          title={isManagement ? "Quick Overview" : "My Workspace"}
          cards={summaryCards}
          onViewAll={
            isManagement
              ? () => navigate(canViewFinance ? "/finance" : canCalcPayroll ? "/payroll" : "/attendance")
              : undefined
          }
        />

        <PayrollProgressTable
          title={canCalcPayroll || canPayPayroll ? "Payroll Progress" : "My Payslips"}
          payrolls={filteredPayrolls}
          selectedRow={selectedRow}
          canCalcPayroll={canCalcPayroll}
          onSelectRow={setSelectedRow}
          onViewAll={canCalcPayroll || canPayPayroll ? () => navigate("/payroll") : undefined}
        />
      </div>

      <aside className="w-full xl:w-80 bg-white border-t xl:border-t-0 xl:border-l border-slate-100 p-6 space-y-6 shrink-0">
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

        <ScheduleCalendarPanel />

        <EmployeesSidebarPanel
          employees={filteredEmployees}
          myEmployee={myEmployee}
          user={user}
          canManageEmployees={canManageEmployees}
          canManageAttendance={canManageAttendance}
          canCalcPayroll={canCalcPayroll}
          onNavigate={navigate}
        />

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

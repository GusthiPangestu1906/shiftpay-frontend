export interface RoleDefinition {
  id: number;
  name: string;
  description: string;
  permissions: string[];
  minHourlyRate: number;
  defaultHourlyRate: number;
  maxHourlyRate: number;
  overtimeRate: number;
  dailyWorkHours: number;
  defaultScheduleId?: number | null;
  isSystem: boolean;
  createdAt: string;
}

export interface WorkSchedule {
  id: number;
  name: string;
  workStartTime: string;
  workEndTime: string;
  dailyWorkHours: number;
  breakMinutes: number;
  gracePeriodMinutes: number;
  workDays: string;
  isFlexible: boolean;
  createdAt: string;
}

export interface User {
  id: number;
  employeeId?: number | null;
  name: string;
  email: string;
  roleId: number;
  role: string;
  isTotpEnabled?: boolean;
  permissions?: string[];
}

export interface Employee {
  id: number;
  roleId: number;
  userId?: number | null;
  name: string;
  email: string;
  position: string;
  hourlyRate: number;
  overtimeRate: number;
  dailyWorkHours: number;
  customScheduleId?: number | null;
  active: boolean;
  createdAt: string;
}

export interface WorkLog {
  id: number;
  employeeId: number;
  date: string;
  clockIn: string;
  clockOut: string | null;
  regularHours: number;
  overtimeHours: number;
  scheduleName?: string;
  isLate?: boolean;
  lateMinutes?: number;
  isCorrected?: boolean;
  correctionReason?: string;
}

export interface AttendanceCorrection {
  id: number;
  employeeId: number;
  workLogId?: number | null;
  date: string;
  correctionType: "Missed Clock-In" | "Missed Clock-Out" | "Both";
  requestedClockIn?: string | null;
  requestedClockOut?: string | null;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
  reviewedByUserId?: number | null;
  reviewNote: string;
  createdAt: string;
}

export interface PayrollRecord {
  id: number;
  employeeId: number;
  employeeName: string;
  periodStart: string;
  periodEnd: string;
  regularPay: number;
  overtimePay: number;
  deductions: number;
  netSalary: number;
  status: "Draft" | "Paid";
  createdAt: string;
  paidAt?: string;
}

export interface FinanceTarget {
  id: number;
  userId: number;
  title: string;
  type: string;
  amount: number;
  startDate: string;
  endDate: string;
  description: string;
}

export interface FinanceTransaction {
  id: number;
  userId: number;
  type: "income" | "expense";
  category: string;
  amount: number;
  date: string;
  description: string;
  createdAt: string;
}

export interface WorkSummary {
  employeeId: number;
  periodStart: string;
  periodEnd: string;
  completedShifts: number;
  openShifts: number;
  regularHours: number;
  overtimeHours: number;
  totalTasks?: number;
  completedTasks?: number;
}

export type DailyTaskStatus = "Todo" | "In Progress" | "Done";

export interface DailyTask {
  id: number;
  employeeId: number;
  date: string;
  projectName: string;
  title: string;
  status: DailyTaskStatus;
  createdByUserId?: number;
  createdByName?: string;
  createdByRole?: string;
  createdAt: string;
}

export interface FinanceStats {
  totalIncome: number;
  totalExpense: number;
  payrollExpense: number;
  balance: number;
  totalDraftPayroll?: number;
  totalPaidPayroll?: number;
  committedPayroll?: number;
  activeBudgetAmount?: number;
  activeBudgetTitle?: string;
  budgetRemaining?: number;
  budgetUsedPercent?: number;
}

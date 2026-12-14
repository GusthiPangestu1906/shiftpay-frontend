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
  isSystem: boolean;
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

export interface FinanceStats {
  totalIncome: number;
  totalExpense: number;
  payrollExpense: number;
  balance: number;
}

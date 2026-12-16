import { MoreVertical } from "lucide-react";
import { formatCurrency } from "../../utils/format";
import type { PayrollRecord } from "../../types";

interface PayrollProgressTableProps {
  title: string;
  payrolls: PayrollRecord[];
  selectedRow: number;
  canCalcPayroll: boolean;
  onSelectRow: (index: number) => void;
  onViewAll?: () => void;
}

export default function PayrollProgressTable({
  title,
  payrolls,
  selectedRow,
  canCalcPayroll,
  onSelectRow,
  onViewAll,
}: PayrollProgressTableProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-slate-800">{title}</h3>
        {onViewAll && (
          <button
            onClick={onViewAll}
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
            {payrolls.slice(0, 6).map((p, idx) => {
              const isActive = idx === selectedRow;
              return (
                <tr
                  key={p.id}
                  onClick={() => onSelectRow(idx)}
                  className={`cursor-pointer transition ${
                    isActive ? "bg-[#4353e8] text-white" : "hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <td className="py-3.5 px-5 font-semibold">{p.employeeName}</td>
                  <td className={`py-3.5 px-4 ${isActive ? "text-indigo-100" : "text-slate-500"}`}>
                    {p.periodStart} - {p.periodEnd}
                  </td>
                  <td className="py-3.5 px-4 font-semibold">{formatCurrency(p.netSalary)}</td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          p.status === "Paid"
                            ? isActive
                              ? "bg-emerald-300"
                              : "bg-emerald-500"
                            : isActive
                            ? "bg-amber-300"
                            : "bg-amber-500"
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
            {payrolls.length === 0 && (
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
  );
}

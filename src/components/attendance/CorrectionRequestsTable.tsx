import { Check, X } from "lucide-react";
import { EmployeeAvatar } from "../Illustrations";
import { formatTime } from "../../utils/format";
import type { AttendanceCorrection, Employee } from "../../types";

interface CorrectionRequestsTableProps {
  corrections: AttendanceCorrection[];
  canReviewCorrections: boolean;
  currentEmployeeId?: number | null;
  getEmployee: (id: number) => Employee | undefined;
  onReview: (id: number, approve: boolean) => void;
}

const STATUS_BADGE_CLASSES: Record<AttendanceCorrection["status"], string> = {
  Approved: "bg-emerald-50 text-emerald-600",
  Rejected: "bg-rose-50 text-rose-600",
  Pending: "bg-amber-50 text-amber-600",
};

export default function CorrectionRequestsTable({
  corrections,
  canReviewCorrections,
  currentEmployeeId,
  getEmployee,
  onReview,
}: CorrectionRequestsTableProps) {
  return (
    <table className="w-full text-sm text-left">
      <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-100 text-xs">
        <tr>
          <th className="py-3.5 px-5">Employee</th>
          <th className="py-3.5 px-4">Date &amp; Type</th>
          <th className="py-3.5 px-4">Requested Time</th>
          <th className="py-3.5 px-4">Reason</th>
          <th className="py-3.5 px-4">Status</th>
          <th className="py-3.5 px-5 text-right">Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {corrections.map((c) => {
          const emp = getEmployee(c.employeeId);
          const empName = emp?.name || `Employee #${c.employeeId}`;
          const canReviewThis =
            canReviewCorrections && c.status === "Pending" && c.employeeId !== currentEmployeeId;

          return (
            <tr key={c.id} className="hover:bg-[#f8f9fd] transition">
              <td className="py-3.5 px-5">
                <div className="flex items-center gap-3">
                  <EmployeeAvatar name={empName} id={c.employeeId} size="sm" />
                  <span className="font-semibold text-slate-800 text-xs">{empName}</span>
                </div>
              </td>
              <td className="py-3.5 px-4 text-xs">
                <p className="font-medium text-slate-800">{c.date}</p>
                <p className="text-[11px] text-slate-400">{c.correctionType}</p>
              </td>
              <td className="py-3.5 px-4 text-xs text-slate-600">
                {c.requestedClockIn ? `In: ${formatTime(c.requestedClockIn)}` : ""}
                {c.requestedClockIn && c.requestedClockOut ? " · " : ""}
                {c.requestedClockOut ? `Out: ${formatTime(c.requestedClockOut)}` : ""}
              </td>
              <td className="py-3.5 px-4 text-xs text-slate-600">{c.reason}</td>
              <td className="py-3.5 px-4">
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${STATUS_BADGE_CLASSES[c.status]}`}>
                  {c.status}
                </span>
              </td>
              <td className="py-3.5 px-5 text-right space-x-1.5 whitespace-nowrap">
                {canReviewThis && (
                  <>
                    <button
                      onClick={() => onReview(c.id, true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => onReview(c.id, false)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </>
                )}
              </td>
            </tr>
          );
        })}
        {corrections.length === 0 && (
          <tr>
            <td colSpan={6} className="p-10 text-center text-xs text-slate-400">
              No attendance correction requests found.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

import { useState, type FormEvent } from "react";
import { FileEdit, X } from "lucide-react";
import { getTodayIsoDate } from "../../utils/format";
import type { AttendanceCorrection } from "../../types";

type CorrectionType = AttendanceCorrection["correctionType"];

interface CorrectionRequestModalProps {
  onClose: () => void;
  onSubmit: (payload: {
    date: string;
    correctionType: CorrectionType;
    requestedClockInTime?: string;
    requestedClockOutTime?: string;
    reason: string;
  }) => Promise<void>;
}

export default function CorrectionRequestModal({ onClose, onSubmit }: CorrectionRequestModalProps) {
  const today = getTodayIsoDate();
  const [date, setDate] = useState(today);
  const [correctionType, setCorrectionType] = useState<CorrectionType>("Missed Clock-Out");
  const [inTime, setInTime] = useState("09:00");
  const [outTime, setOutTime] = useState("17:00");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await onSubmit({
        date,
        correctionType,
        requestedClockInTime: correctionType === "Missed Clock-In" || correctionType === "Both" ? inTime : undefined,
        requestedClockOutTime: correctionType === "Missed Clock-Out" || correctionType === "Both" ? outTime : undefined,
        reason,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit correction request");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-100 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <FileEdit className="w-4 h-4 text-[#4353e8]" />
            Request Attendance Correction
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Date</label>
              <input
                type="date"
                required
                max={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Correction Type</label>
              <select
                value={correctionType}
                onChange={(e) => setCorrectionType(e.target.value as CorrectionType)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
              >
                <option value="Missed Clock-Out">Missed Clock-Out</option>
                <option value="Missed Clock-In">Missed Clock-In</option>
                <option value="Both">Both</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(correctionType === "Missed Clock-In" || correctionType === "Both") && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Actual Clock-In</label>
                <input
                  type="time"
                  required
                  value={inTime}
                  onChange={(e) => setInTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                />
              </div>
            )}
            {(correctionType === "Missed Clock-Out" || correctionType === "Both") && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Actual Clock-Out</label>
                <input
                  type="time"
                  required
                  value={outTime}
                  onChange={(e) => setOutTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Reason</label>
            <input
              required
              placeholder="e.g. Forgot to clock out before closing store"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-xs transition"
            >
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

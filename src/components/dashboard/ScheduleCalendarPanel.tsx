import { useState } from "react";
import { Calendar } from "lucide-react";

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export default function ScheduleCalendarPanel() {
  const today = new Date();
  const currentDayIdx = Math.min(4, Math.max(0, today.getDay() - 1));
  const [activeDay, setActiveDay] = useState<number>(currentDayIdx);
  const monthName = today.toLocaleDateString("en-US", { month: "short" });

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-bold text-slate-800">Schedule Calendar</h4>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100 text-[11px] font-medium text-slate-600">
          <Calendar className="w-3 h-3 text-[#4353e8]" />
          {monthName}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1.5 text-center">
        {WEEK_DAYS.map((day, idx) => {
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
  );
}

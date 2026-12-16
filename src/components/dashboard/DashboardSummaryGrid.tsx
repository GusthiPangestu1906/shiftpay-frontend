import type { LucideIcon } from "lucide-react";

export interface SummaryCardItem {
  label: string;
  sub: string;
  icon: LucideIcon;
  bg: string;
  onClick?: () => void;
}

interface DashboardSummaryGridProps {
  title: string;
  cards: SummaryCardItem[];
  onViewAll?: () => void;
}

export default function DashboardSummaryGrid({ title, cards, onViewAll }: DashboardSummaryGridProps) {
  if (cards.length === 0) return null;

  const summaryGridClass =
    cards.length >= 5
      ? "lg:grid-cols-5"
      : cards.length === 4
      ? "lg:grid-cols-4"
      : "lg:grid-cols-3";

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
      <div className={`grid grid-cols-2 sm:grid-cols-3 ${summaryGridClass} gap-3`}>
        {cards.map(({ label, sub, icon: Icon, bg, onClick }) => {
          const content = (
            <>
              <div className={`w-10 h-10 rounded-xl ${bg} text-white flex items-center justify-center mb-3 shadow-xs`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-800 leading-tight">{label}</span>
              <span className="text-[11px] text-slate-400 mt-1 truncate max-w-full">{sub}</span>
            </>
          );

          return onClick ? (
            <button
              key={label}
              onClick={onClick}
              className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition text-center flex flex-col items-center"
            >
              {content}
            </button>
          ) : (
            <div
              key={label}
              className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs text-center flex flex-col items-center"
            >
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}

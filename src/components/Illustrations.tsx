import heroPersonSvg from "../assets/hero-person.svg";
import teamPeopleSvg from "../assets/team-people.svg";
import attendanceTimeSvg from "../assets/attendance-time.svg";
import payrollCalcSvg from "../assets/payroll-calc.svg";
import financeCashflowSvg from "../assets/finance-cashflow.svg";
import dailyBacklogSvg from "../assets/daily-backlog.svg";

interface IllustrationProps {
  className?: string;
}

export function HeroPersonIllustration({ className = "w-52 h-40" }: IllustrationProps) {
  return (
    <img
      src={heroPersonSvg}
      alt="Dashboard Assistant"
      className={`object-contain select-none ${className}`}
    />
  );
}

export function TeamPeopleIllustration({ className = "w-52 h-32" }: IllustrationProps) {
  return (
    <img
      src={teamPeopleSvg}
      alt="Team Management"
      className={`object-contain select-none ${className}`}
    />
  );
}

export function AttendanceIllustration({ className = "w-52 h-32" }: IllustrationProps) {
  return (
    <img
      src={attendanceTimeSvg}
      alt="Attendance & Schedule"
      className={`object-contain select-none ${className}`}
    />
  );
}

export function PayrollIllustration({ className = "w-52 h-32" }: IllustrationProps) {
  return (
    <img
      src={payrollCalcSvg}
      alt="Payroll Processing"
      className={`object-contain select-none ${className}`}
    />
  );
}

export function FinanceIllustration({ className = "w-52 h-32" }: IllustrationProps) {
  return (
    <img
      src={financeCashflowSvg}
      alt="Finance & Cashflow"
      className={`object-contain select-none ${className}`}
    />
  );
}

export function BacklogIllustration({ className = "w-52 h-32" }: IllustrationProps) {
  return (
    <img
      src={dailyBacklogSvg}
      alt="Daily Work Backlog"
      className={`object-contain select-none ${className}`}
    />
  );
}

const AVATAR_BGS = ["b6e3f4", "c0aede", "d1d4f9", "ffd5dc", "ffdfbf"];

export function EmployeeAvatar({
  name,
  id,
  size = "md",
}: {
  name: string;
  id: number;
  size?: "sm" | "md" | "lg";
}) {
  const bg = AVATAR_BGS[id % AVATAR_BGS.length];
  const sizeClass = size === "sm" ? "w-8 h-8" : size === "lg" ? "w-11 h-11" : "w-9 h-9";
  const src = `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(name)}&backgroundColor=${bg}`;

  return (
    <img
      src={src}
      alt={name}
      className={`${sizeClass} rounded-full object-cover shrink-0 ring-2 ring-white shadow-xs bg-slate-100`}
    />
  );
}

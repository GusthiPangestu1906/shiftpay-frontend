import { useEffect, useState } from "react";
import { Link, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, Clock, FolderKanban, Banknote, Wallet, ShieldCheck, LogOut } from "lucide-react";
import { authService } from "../services/auth.service";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, perm: "dashboard:view" },
  { to: "/employees", label: "Employees", icon: Users, perm: "employees:manage" },
  { to: "/attendance", label: "Attendance", icon: Clock, perm: "attendance:manage" },
  { to: "/backlog", label: "Daily Backlog", icon: FolderKanban, perm: "attendance:manage" },
  { to: "/payroll", label: "Payroll", icon: Banknote, perm: "payroll:calculate" },
  { to: "/finance", label: "Payroll Budget", icon: Wallet, perm: "finance:manage" },
  { to: "/roles", label: "Roles & RBAC", icon: ShieldCheck, perm: "roles:manage" },
];

export default function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [permissions, setPermissions] = useState<string[] | null>(null);

  useEffect(() => {
    authService
      .me()
      .then((res) => setPermissions(res.user.permissions ?? []))
      .catch(() => {});
  }, []);

  function handleLogout() {
    authService.logout();
    navigate("/login");
  }

  const visibleNav = permissions
    ? navItems.filter((item) => permissions.includes(item.perm))
    : navItems;

  const activeNavItem = navItems.find((item) => item.to === pathname);
  if (permissions !== null && activeNavItem && !permissions.includes(activeNavItem.perm)) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex bg-[#f5f7fc] text-slate-800">
      {/* Left White Sidebar */}
      <aside className="w-60 bg-white border-r border-slate-100 flex flex-col justify-between py-6">
        <div>
          <div className="flex items-center gap-2.5 px-6 mb-8">
            <div className="w-8 h-8 rounded-full bg-[#4353e8] text-white flex items-center justify-center font-bold text-sm shadow-sm">
              S
            </div>
            <span className="text-lg font-bold text-slate-800 tracking-tight">ShiftPay</span>
          </div>

          <nav className="space-y-1">
            {visibleNav.map(({ to, label, icon: Icon }) => {
              const active = pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`relative flex items-center gap-3 px-6 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-[#eef0fd] text-[#4353e8]"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                  {active && (
                    <span className="absolute right-0 top-1.5 bottom-1.5 w-1 rounded-l-full bg-[#4353e8]" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-6 py-3 text-sm font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition w-full"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

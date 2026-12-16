import { useEffect, useState, type FormEvent } from "react";
import { ShieldCheck, Plus, Pencil, Trash2, Lock, Wallet, Layers, Clock, X } from "lucide-react";
import { roleService } from "../services/role.service";
import { scheduleService } from "../services/schedule.service";
import { TeamPeopleIllustration } from "../components/Illustrations";
import type { RoleDefinition, WorkSchedule } from "../types";

const PERMISSION_LABELS: Record<string, string> = {
  "dashboard:view": "View Dashboard",
  "employees:manage": "Manage Employees",
  "attendance:manage": "Manage Attendance",
  "payroll:calculate": "Calculate Payroll",
  "payroll:pay": "Approve & Pay Payroll",
  "finance:manage": "Manage Finance & Cashflow",
  "roles:manage": "Manage Roles & RBAC",
};

const SHORT_PERMISSION_LABELS: Record<string, string> = {
  "dashboard:view": "Dashboard",
  "employees:manage": "Employees",
  "attendance:manage": "Attendance",
  "payroll:calculate": "Payroll Calc",
  "payroll:pay": "Pay Approval",
  "finance:manage": "Finance",
  "roles:manage": "Roles & RBAC",
};

export default function RolesPage() {
  const [activeTab, setActiveTab] = useState<"roles" | "schedules">("roles");
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [schedules, setSchedules] = useState<WorkSchedule[]>([]);
  const [allPerms, setAllPerms] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleDefinition | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [permissions, setPermissions] = useState<string[]>(["dashboard:view", "attendance:manage"]);
  const [minHourlyRate, setMinHourlyRate] = useState("20000");
  const [defaultHourlyRate, setDefaultHourlyRate] = useState("30000");
  const [maxHourlyRate, setMaxHourlyRate] = useState("60000");
  const [overtimeRate, setOvertimeRate] = useState("45000");
  const [dailyWorkHours, setDailyWorkHours] = useState("8");
  const [defaultScheduleId, setDefaultScheduleId] = useState<string>("");

  // Work Schedule Modal state
  const [isSchedModalOpen, setIsSchedModalOpen] = useState(false);
  const [editingSched, setEditingSched] = useState<WorkSchedule | null>(null);
  const [schedName, setSchedName] = useState("");
  const [schedStart, setSchedStart] = useState("09:00");
  const [schedEnd, setSchedEnd] = useState("17:00");
  const [schedHours, setSchedHours] = useState("8");
  const [schedBreak, setSchedBreak] = useState("60");
  const [schedGrace, setSchedGrace] = useState("15");
  const [schedDays, setSchedDays] = useState("Mon,Tue,Wed,Thu,Fri");
  const [schedFlex, setSchedFlex] = useState(false);

  const load = () => {
    roleService.list().then(setRoles).catch(() => {});
    roleService.listPermissions().then(setAllPerms).catch(() => {});
    scheduleService.list().then(setSchedules).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  function openCreateModal() {
    setError("");
    setEditingRole(null);
    setName("");
    setDescription("");
    setPermissions(["dashboard:view", "attendance:manage"]);
    setMinHourlyRate("20000");
    setDefaultHourlyRate("30000");
    setMaxHourlyRate("60000");
    setOvertimeRate("45000");
    setDailyWorkHours("8");
    setDefaultScheduleId(schedules[0] ? String(schedules[0].id) : "");
    setIsModalOpen(true);
  }

  function openEditModal(role: RoleDefinition) {
    setError("");
    setEditingRole(role);
    setName(role.name);
    setDescription(role.description);
    setPermissions([...role.permissions]);
    setMinHourlyRate(String(role.minHourlyRate));
    setDefaultHourlyRate(String(role.defaultHourlyRate));
    setMaxHourlyRate(String(role.maxHourlyRate));
    setOvertimeRate(String(role.overtimeRate));
    setDailyWorkHours(String(role.dailyWorkHours));
    setDefaultScheduleId(role.defaultScheduleId ? String(role.defaultScheduleId) : "");
    setIsModalOpen(true);
  }

  function openCreateSchedule() {
    setError("");
    setEditingSched(null);
    setSchedName("");
    setSchedStart("09:00");
    setSchedEnd("17:00");
    setSchedHours("8");
    setSchedBreak("60");
    setSchedGrace("15");
    setSchedDays("Mon,Tue,Wed,Thu,Fri");
    setSchedFlex(false);
    setIsSchedModalOpen(true);
  }

  function openEditSchedule(s: WorkSchedule) {
    setError("");
    setEditingSched(s);
    setSchedName(s.name);
    setSchedStart(s.workStartTime);
    setSchedEnd(s.workEndTime);
    setSchedHours(String(s.dailyWorkHours));
    setSchedBreak(String(s.breakMinutes));
    setSchedGrace(String(s.gracePeriodMinutes));
    setSchedDays(s.workDays);
    setSchedFlex(s.isFlexible);
    setIsSchedModalOpen(true);
  }

  async function handleScheduleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const payload = {
      name: schedName,
      workStartTime: schedStart,
      workEndTime: schedEnd,
      dailyWorkHours: Number(schedHours),
      breakMinutes: Number(schedBreak),
      gracePeriodMinutes: Number(schedGrace),
      workDays: schedDays,
      isFlexible: schedFlex,
    };

    try {
      if (editingSched) {
        await scheduleService.update(editingSched.id, payload);
      } else {
        await scheduleService.create(payload);
      }
      setIsSchedModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save work schedule");
    }
  }

  async function handleDeleteSchedule(s: WorkSchedule) {
    setError("");
    try {
      await scheduleService.remove(s.id);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete work schedule");
    }
  }

  function togglePermission(perm: string) {
    if (editingRole?.isSystem && perm === "roles:manage") return;
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const minR = Number(minHourlyRate);
    const defR = Number(defaultHourlyRate);
    const maxR = Number(maxHourlyRate);
    if (minR > defR || defR > maxR) {
      setError("Salary band must satisfy: Min Rate <= Default Rate <= Max Rate.");
      return;
    }

    const payload = {
      name,
      description,
      permissions,
      minHourlyRate: minR,
      defaultHourlyRate: defR,
      maxHourlyRate: maxR,
      overtimeRate: Number(overtimeRate),
      dailyWorkHours: Number(dailyWorkHours),
      defaultScheduleId: defaultScheduleId ? Number(defaultScheduleId) : null,
    };

    try {
      if (editingRole) {
        await roleService.update(editingRole.id, payload);
      } else {
        await roleService.create(payload);
      }
      setIsModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save role");
    }
  }

  async function handleDelete(role: RoleDefinition) {
    setError("");
    try {
      await roleService.remove(role.id);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cannot delete role");
    }
  }

  const fmt = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#eef0fd] text-[#4353e8] text-[11px] font-semibold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              RBAC &amp; Compensation Master
            </span>
            <h2 className="text-2xl font-bold text-slate-800">Roles &amp; Salary Bands</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Define custom roles, module access permissions, and min–max hourly wage guardrails.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <Layers className="w-4 h-4 text-[#4353e8]" />
              <span className="text-slate-500">Total Roles:</span>
              <span className="font-bold text-slate-800">{roles.length}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <Lock className="w-4 h-4 text-amber-500" />
              <span className="text-slate-500">System Protected:</span>
              <span className="font-bold text-slate-800">{roles.filter((r) => r.isSystem).length}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <Wallet className="w-4 h-4 text-emerald-600" />
              <span className="text-slate-500">Custom Roles:</span>
              <span className="font-bold text-slate-800">{roles.filter((r) => !r.isSystem).length}</span>
            </div>
          </div>
        </div>

        <TeamPeopleIllustration className="w-48 h-32 shrink-0" />
      </div>

      {error && !isModalOpen && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Tabs + Section Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-white border border-slate-100 shadow-xs">
          <button
            type="button"
            onClick={() => {
              setError("");
              setActiveTab("roles");
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === "roles" ? "bg-[#4353e8] text-white" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Role Definitions ({roles.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setError("");
              setActiveTab("schedules");
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === "schedules" ? "bg-[#4353e8] text-white" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Work Schedules ({schedules.length})
          </button>
        </div>

        <button
          onClick={activeTab === "roles" ? openCreateModal : openCreateSchedule}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          {activeTab === "roles" ? "Create Role" : "Create Schedule"}
        </button>
      </div>

      {activeTab === "roles" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {roles.map((role) => {
          const shownPerms = role.permissions.slice(0, 3);
          const extraCount = role.permissions.length - shownPerms.length;

          return (
            <div
              key={role.id}
              className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-4"
            >
              {/* Card Top */}
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#eef0fd] text-[#4353e8] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-800">{role.name}</h4>
                        {role.isSystem && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-semibold">
                            <Lock className="w-2.5 h-2.5" /> System
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {role.permissions.length}/{allPerms.length || role.permissions.length} Modules Enabled
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openEditModal(role)}
                      title="Edit Role"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#4353e8] hover:bg-indigo-50 transition"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {!role.isSystem && (
                      <button
                        onClick={() => handleDelete(role)}
                        title="Delete Role"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-500 mt-3 line-clamp-2 min-h-8">
                  {role.description || "No description provided."}
                </p>
              </div>

              {/* Compensation Box */}
              <div className="bg-[#f5f7fc] rounded-xl p-3.5 space-y-2 border border-slate-100/80">
                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] font-medium text-slate-500">Default Wage</span>
                  <span className="text-sm font-bold text-[#4353e8] whitespace-nowrap">
                    {fmt(role.defaultHourlyRate)}
                    <span className="text-[11px] font-normal text-slate-400">/hr</span>
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-600">
                  <span>Salary Band</span>
                  <span className="font-semibold whitespace-nowrap">
                    {fmt(role.minHourlyRate)} – {fmt(role.maxHourlyRate)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Overtime &amp; Shift</span>
                  <span className="whitespace-nowrap">
                    {fmt(role.overtimeRate)}/hr · {role.dailyWorkHours}h/day
                  </span>
                </div>
              </div>

              {/* Compact Permissions Summary */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
                {shownPerms.map((perm) => (
                  <span
                    key={perm}
                    className="px-2 py-0.5 rounded-md bg-[#eef0fd] text-[#4353e8] text-[10px] font-semibold"
                  >
                    {SHORT_PERMISSION_LABELS[perm] || perm}
                  </span>
                ))}
                {extraCount > 0 && (
                  <button
                    type="button"
                    onClick={() => openEditModal(role)}
                    className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-semibold transition"
                  >
                    +{extraCount} more
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {schedules.map((sched) => (
            <div
              key={sched.id}
              className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#eef0fd] text-[#4353e8] flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{sched.name}</h4>
                      <p className="text-[11px] text-slate-400">
                        {sched.workStartTime} – {sched.workEndTime} · {sched.dailyWorkHours}h/day
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openEditSchedule(sched)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#4353e8] hover:bg-indigo-50 transition"
                      title="Edit Schedule"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteSchedule(sched)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="Delete Schedule"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#f5f7fc]">
                    <p className="text-[10px] text-slate-400">Break / Grace</p>
                    <p className="font-semibold text-slate-700 mt-0.5">
                      {sched.breakMinutes}m · {sched.isFlexible ? "Flex" : `${sched.gracePeriodMinutes}m grace`}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#f5f7fc]">
                    <p className="text-[10px] text-slate-400">Active Days</p>
                    <p className="font-semibold text-slate-700 mt-0.5 truncate">{sched.workDays}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Role Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-100 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#4353e8]" />
                {editingRole ? `Edit Role: ${editingRole.name}` : "Create Custom Role"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Role Name</label>
                  <input
                    required
                    placeholder="e.g. Store Supervisor"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Work Hours / Day</label>
                  <input
                    type="number"
                    required
                    value={dailyWorkHours}
                    onChange={(e) => setDailyWorkHours(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Description</label>
                  <input
                    placeholder="Short role responsibility summary..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Default Work Schedule</label>
                  <select
                    value={defaultScheduleId}
                    onChange={(e) => setDefaultScheduleId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  >
                    <option value="">Default Company Schedule</option>
                    {schedules.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.workStartTime}–{s.workEndTime})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Min Rate (/hr)</label>
                  <input
                    type="number"
                    required
                    value={minHourlyRate}
                    onChange={(e) => setMinHourlyRate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Default Rate (/hr)</label>
                  <input
                    type="number"
                    required
                    value={defaultHourlyRate}
                    onChange={(e) => {
                      setDefaultHourlyRate(e.target.value);
                      setOvertimeRate(String(Math.round(Number(e.target.value || 0) * 1.5)));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Max Rate (/hr)</label>
                  <input
                    type="number"
                    required
                    value={maxHourlyRate}
                    onChange={(e) => setMaxHourlyRate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Overtime (/hr)</label>
                  <input
                    type="number"
                    required
                    value={overtimeRate}
                    onChange={(e) => setOvertimeRate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2">RBAC Permissions</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {allPerms.map((perm) => {
                    const checked = permissions.includes(perm);
                    const locked = Boolean(editingRole?.isSystem && perm === "roles:manage");
                    return (
                      <label
                        key={perm}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                          checked ? "bg-[#eef0fd] border-[#4353e8]/30 text-slate-800" : "bg-slate-50 border-slate-200 text-slate-600"
                        } ${locked ? "opacity-70 cursor-not-allowed" : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={locked}
                          onChange={() => togglePermission(perm)}
                          className="accent-[#4353e8]"
                        />
                        <div>
                          <p className="font-semibold">{PERMISSION_LABELS[perm] || perm}</p>
                          <p className="text-[10px] text-slate-400">{perm}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-xs transition"
                >
                  {editingRole ? "Save Role Changes" : "Create Role"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Create / Edit Work Schedule Modal */}
      {isSchedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-100 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#4353e8]" />
                {editingSched ? `Edit Schedule: ${editingSched.name}` : "Create Custom Work Schedule"}
              </h3>
              <button
                type="button"
                onClick={() => setIsSchedModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Schedule Name</label>
                <input
                  required
                  placeholder="e.g. Morning Shift (07:00 - 15:00)"
                  value={schedName}
                  onChange={(e) => setSchedName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Start Time</label>
                  <input
                    type="time"
                    required
                    value={schedStart}
                    onChange={(e) => setSchedStart(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">End Time</label>
                  <input
                    type="time"
                    required
                    value={schedEnd}
                    onChange={(e) => setSchedEnd(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Work Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={schedHours}
                    onChange={(e) => setSchedHours(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Break (Minutes)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={schedBreak}
                    onChange={(e) => setSchedBreak(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Late Grace (Minutes)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    disabled={schedFlex}
                    value={schedGrace}
                    onChange={(e) => setSchedGrace(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8] disabled:opacity-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Active Work Days</label>
                <input
                  required
                  placeholder="Mon,Tue,Wed,Thu,Fri"
                  value={schedDays}
                  onChange={(e) => setSchedDays(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                />
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={schedFlex}
                  onChange={(e) => setSchedFlex(e.target.checked)}
                  className="accent-[#4353e8]"
                />
                <div>
                  <p className="font-semibold text-slate-700">Flexible Hours Mode</p>
                  <p className="text-[11px] text-slate-400">No late arrival flag — employee only needs to fulfill daily work hours.</p>
                </div>
              </label>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsSchedModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-xs transition"
                >
                  {editingSched ? "Save Schedule" : "Create Schedule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

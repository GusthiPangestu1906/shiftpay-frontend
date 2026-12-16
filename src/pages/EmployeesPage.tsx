import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Trash2, Search, UserPlus, Users, Wallet, Clock, CheckCircle2, Mail, X } from "lucide-react";
import { employeeService } from "../services/employee.service";
import { roleService } from "../services/role.service";
import { scheduleService } from "../services/schedule.service";
import { EmployeeAvatar, TeamPeopleIllustration } from "../components/Illustrations";
import type { Employee, RoleDefinition, WorkSchedule } from "../types";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [schedules, setSchedules] = useState<WorkSchedule[]>([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const [roleId, setRoleId] = useState<number>(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [position, setPosition] = useState("");
  const [hourlyRate, setHourlyRate] = useState("25000");
  const [overtimeRate, setOvertimeRate] = useState("37500");
  const [dailyWorkHours, setDailyWorkHours] = useState("8");
  const [customScheduleId, setCustomScheduleId] = useState<string>("");

  const load = () => {
    employeeService.list().then(setEmployees).catch(() => {});
    scheduleService.list().then(setSchedules).catch(() => {});
    roleService.list().then((list) => {
      setRoles(list);
      if (list.length > 0 && roleId === 0) {
        const defaultRole = list.find((r) => !r.isSystem) ?? list[0];
        setRoleId(defaultRole.id);
      }
    }).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  function applyRoleDefaults(selectedRoleId: number) {
    setRoleId(selectedRoleId);
    const r = roles.find((x) => x.id === selectedRoleId);
    if (r) {
      setPosition(r.name);
      setHourlyRate(String(r.defaultHourlyRate));
      setOvertimeRate(String(r.overtimeRate));
      setDailyWorkHours(String(r.dailyWorkHours));
    }
  }

  function openCreateModal() {
    setError("");
    setEditingId(null);
    setName("");
    setEmail("");
    setCustomScheduleId("");
    const defaultRole = roles.find((r) => !r.isSystem) ?? roles[0];
    if (defaultRole) {
      setRoleId(defaultRole.id);
      setPosition(defaultRole.name);
      setHourlyRate(String(defaultRole.defaultHourlyRate));
      setOvertimeRate(String(defaultRole.overtimeRate));
      setDailyWorkHours(String(defaultRole.dailyWorkHours));
    }
    setIsModalOpen(true);
  }

  function openEditModal(emp: Employee) {
    setError("");
    setEditingId(emp.id);
    setRoleId(emp.roleId);
    setName(emp.name);
    setEmail(emp.email);
    setPosition(emp.position);
    setHourlyRate(String(emp.hourlyRate));
    setOvertimeRate(String(emp.overtimeRate));
    setDailyWorkHours(String(emp.dailyWorkHours));
    setCustomScheduleId(emp.customScheduleId ? String(emp.customScheduleId) : "");
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingId(null);
    setError("");
  }

  const activeRole = roles.find((r) => r.id === roleId);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const rateNum = Number(hourlyRate);
    if (activeRole && (rateNum < activeRole.minHourlyRate || rateNum > activeRole.maxHourlyRate)) {
      setError(
        `Hourly rate must be within ${activeRole.name}'s salary band (Rp ${activeRole.minHourlyRate.toLocaleString("id-ID")} – Rp ${activeRole.maxHourlyRate.toLocaleString("id-ID")}).`
      );
      return;
    }

    const payload = {
      roleId,
      name,
      email,
      position,
      hourlyRate: rateNum,
      overtimeRate: Number(overtimeRate),
      dailyWorkHours: Number(dailyWorkHours),
      customScheduleId: customScheduleId ? Number(customScheduleId) : null,
    };

    try {
      if (editingId !== null) {
        await employeeService.update(editingId, payload);
      } else {
        await employeeService.create(payload);
      }
      closeModal();
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save employee");
    }
  }

  async function handleDelete(id: number) {
    await employeeService.remove(id);
    load();
  }

  const filtered = search.trim()
    ? employees.filter(
        (e) =>
          e.name.toLowerCase().includes(search.toLowerCase()) ||
          e.email.toLowerCase().includes(search.toLowerCase()) ||
          e.position.toLowerCase().includes(search.toLowerCase())
      )
    : employees;

  const avgRate =
    employees.length > 0
      ? Math.round(employees.reduce((s, e) => s + e.hourlyRate, 0) / employees.length)
      : 0;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#eef0fd] text-[#4353e8] text-[11px] font-semibold mb-2">
              <Users className="w-3.5 h-3.5" />
              Team Directory
            </span>
            <h2 className="text-2xl font-bold text-slate-800">Employee Management</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Register employees with company email and Master Role so they can activate 2FA login accounts.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <Users className="w-4 h-4 text-[#4353e8]" />
              <span className="text-slate-500">Total:</span>
              <span className="font-bold text-slate-800">{employees.length} Employees</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <Wallet className="w-4 h-4 text-emerald-600" />
              <span className="text-slate-500">Avg. Rate:</span>
              <span className="font-bold text-slate-800">Rp {avgRate.toLocaleString("id-ID")}/hr</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <Clock className="w-4 h-4 text-amber-500" />
              <span className="text-slate-500">Master Roles:</span>
              <span className="font-bold text-slate-800">{roles.length} Roles</span>
            </div>
          </div>
        </div>

        <TeamPeopleIllustration className="w-48 h-32 shrink-0" />
      </div>

      {/* Employee Directory Table */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-800">Employee Directory</h3>
          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, or role..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-[#4353e8]"
              />
            </div>
            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-xs transition shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              Add Employee
            </button>
          </div>
        </div>

        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-100 text-xs">
            <tr>
              <th className="py-3.5 px-5">Employee</th>
              <th className="py-3.5 px-4">Role / Position</th>
              <th className="py-3.5 px-4">Hourly Rate</th>
              <th className="py-3.5 px-4">Account Status</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((emp) => (
              <tr key={emp.id} className="hover:bg-[#f8f9fd] transition">
                <td className="py-3.5 px-5">
                  <div className="flex items-center gap-3">
                    <EmployeeAvatar name={emp.name} id={emp.id} size="md" />
                    <div>
                      <p className="font-semibold text-slate-800">{emp.name}</p>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {emp.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <span className="px-2.5 py-1 rounded-full bg-[#eef0fd] text-[#4353e8] text-xs font-medium">
                    {emp.position}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-xs">
                  <p className="font-semibold text-slate-700">Rp {emp.hourlyRate.toLocaleString("id-ID")}/hr</p>
                  <p className="text-slate-400">OT: Rp {emp.overtimeRate.toLocaleString("id-ID")} · {emp.dailyWorkHours}h</p>
                </td>
                <td className="py-3.5 px-4">
                  {emp.userId ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold">
                      <CheckCircle2 className="w-3 h-3" /> Activated
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-semibold">
                      Pending Activation
                    </span>
                  )}
                </td>
                <td className="py-3.5 px-5 text-right space-x-2 whitespace-nowrap">
                  <button
                    onClick={() => openEditModal(emp)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-[#4353e8] text-xs font-medium transition"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(emp.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-medium transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="p-10 text-center space-y-3">
                  <p className="text-xs text-slate-400">
                    {employees.length === 0 ? "No employees added yet." : "No employees match your search."}
                  </p>
                  {employees.length === 0 && (
                    <button
                      onClick={openCreateModal}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold transition"
                    >
                      <UserPlus className="w-4 h-4" />
                      Add First Employee
                    </button>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Employee Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-100 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#4353e8]" />
                {editingId !== null ? "Edit Employee" : "Add New Employee"}
              </h3>
              <button
                type="button"
                onClick={closeModal}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Full Name</label>
                  <input
                    placeholder="e.g. John Doe"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Work Email (for Login)</label>
                  <input
                    type="email"
                    placeholder="john@company.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Master Role</label>
                  <select
                    value={roleId}
                    onChange={(e) => applyRoleDefaults(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Position Label</label>
                  <input
                    placeholder="Auto-filled from Role"
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Hourly Rate (Rp)</label>
                  <input
                    type="number"
                    required
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Overtime Rate / Hr</label>
                  <input
                    type="number"
                    required
                    value={overtimeRate}
                    onChange={(e) => setOvertimeRate(e.target.value)}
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

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Work Schedule (Optional Override)
                </label>
                <select
                  value={customScheduleId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomScheduleId(val);
                    const s = schedules.find((x) => x.id === Number(val));
                    if (s) setDailyWorkHours(String(s.dailyWorkHours));
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                >
                  <option value="">Inherit from Master Role</option>
                  {schedules.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.workStartTime}–{s.workEndTime} · {s.dailyWorkHours}h)
                    </option>
                  ))}
                </select>
              </div>

              {activeRole && (
                <div className="p-3 rounded-xl bg-[#f5f7fc] border border-slate-100 text-xs text-slate-500 flex items-center justify-between">
                  <span>Allowed Salary Band ({activeRole.name}):</span>
                  <span className="font-bold text-[#4353e8]">
                    Rp {activeRole.minHourlyRate.toLocaleString("id-ID")} – Rp {activeRole.maxHourlyRate.toLocaleString("id-ID")}
                  </span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-xs transition"
                >
                  {editingId !== null ? "Save Changes" : "Save Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

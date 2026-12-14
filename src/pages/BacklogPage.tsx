import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Circle,
  Clock3,
  FolderKanban,
  ListPlus,
  Lock,
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { authService } from "../services/auth.service";
import { employeeService } from "../services/employee.service";
import { taskService } from "../services/task.service";
import { BacklogIllustration, EmployeeAvatar } from "../components/Illustrations";
import type { DailyTask, DailyTaskStatus, Employee, User } from "../types";

const NEXT_STATUS: Record<DailyTaskStatus, DailyTaskStatus> = {
  Todo: "In Progress",
  "In Progress": "Done",
  Done: "Todo",
};

const STATUS_STYLE: Record<DailyTaskStatus, string> = {
  Todo: "bg-slate-100 text-slate-600 hover:bg-slate-200",
  "In Progress": "bg-amber-50 text-amber-600 hover:bg-amber-100",
  Done: "bg-emerald-50 text-emerald-600 hover:bg-emerald-100",
};

const READONLY_STATUS_STYLE: Record<DailyTaskStatus, string> = {
  Todo: "bg-slate-100 text-slate-600",
  "In Progress": "bg-amber-50 text-amber-600",
  Done: "bg-emerald-50 text-emerald-600",
};

function parseBulkLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-*•]+|\d+[.)])\s+/, "").trim())
    .filter(Boolean);
}

export default function BacklogPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [user, setUser] = useState<User | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [date, setDate] = useState(today);
  const [filterEmpId, setFilterEmpId] = useState<number>(0);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  // Unified Add / Bulk Add Modal state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"single" | "bulk">("single");
  const [targetEmpId, setTargetEmpId] = useState<number>(0);
  const [modalProject, setModalProject] = useState("");
  const [modalTitle, setModalTitle] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [modalError, setModalError] = useState("");
  const [modalSaving, setModalSaving] = useState(false);

  // Quick inline add inside an existing project card
  const [inlineProject, setInlineProject] = useState<string | null>(null);
  const [inlineTitle, setInlineTitle] = useState("");

  const perms = user?.permissions ?? [];
  const canManageAll = perms.includes("employees:manage") || perms.includes("payroll:calculate");
  const canEdit = perms.includes("attendance:manage") || canManageAll;

  useEffect(() => {
    authService
      .me()
      .then((res) => {
        setUser(res.user);
        if (res.user.employeeId) {
          setTargetEmpId(res.user.employeeId);
        }
      })
      .catch(() => {});

    employeeService
      .list()
      .then((list) => {
        setEmployees(list);
        if (list.length > 0) {
          setTargetEmpId((prev) => (prev === 0 ? list[0].id : prev));
        }
      })
      .catch(() => {});
  }, []);

  const loadTasks = useCallback(() => {
    taskService
      .list({
        date,
        employeeId: canManageAll && filterEmpId > 0 ? filterEmpId : undefined,
      })
      .then(setTasks)
      .catch(() => {});
  }, [date, canManageAll, filterEmpId]);

  useEffect(() => {
    if (user) loadTasks();
  }, [user, loadTasks]);

  const projectSuggestions = Array.from(new Set(tasks.map((t) => t.projectName))).sort();
  const bulkLines = parseBulkLines(bulkText);
  const resolvedEmpId = canManageAll
    ? filterEmpId > 0
      ? filterEmpId
      : targetEmpId
    : user?.employeeId ?? 0;

  function openAddModal(mode: "single" | "bulk") {
    setModalMode(mode);
    setModalError("");
    if (canManageAll && filterEmpId > 0) {
      setTargetEmpId(filterEmpId);
    }
    setModalProject((prev) => prev || projectSuggestions[0] || "");
    setModalTitle("");
    setBulkText("");
    setIsAddOpen(true);
  }

  async function handleModalSubmit(e: FormEvent) {
    e.preventDefault();
    setModalError("");
    const empId = canManageAll ? targetEmpId : user?.employeeId ?? 0;
    if (empId <= 0) {
      setModalError("No employee profile linked to assign tasks.");
      return;
    }

    if (modalMode === "bulk" && bulkLines.length === 0) {
      setModalError("Enter at least one task line.");
      return;
    }

    setModalSaving(true);
    try {
      if (modalMode === "bulk") {
        await taskService.createBulk({
          employeeId: empId,
          projectName: modalProject,
          titles: bulkLines,
          date,
        });
      } else {
        await taskService.create({
          employeeId: empId,
          projectName: modalProject,
          title: modalTitle,
          date,
        });
      }
      setIsAddOpen(false);
      loadTasks();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Failed to save backlog task(s)");
    } finally {
      setModalSaving(false);
    }
  }

  async function handleInlineAdd(e: FormEvent, project: string) {
    e.preventDefault();
    setError("");
    if (resolvedEmpId <= 0 || !inlineTitle.trim()) return;

    try {
      await taskService.create({
        employeeId: resolvedEmpId,
        projectName: project,
        title: inlineTitle,
        date,
      });
      setInlineTitle("");
      loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add task");
    }
  }

  async function handleCycleStatus(task: DailyTask) {
    try {
      await taskService.update(task.id, { status: NEXT_STATUS[task.status] });
      loadTasks();
    } catch {
      // ignore unauthorized
    }
  }

  async function handleDelete(id: number) {
    try {
      await taskService.remove(id);
      loadTasks();
    } catch {
      // ignore
    }
  }

  const getEmployee = (id: number) => employees.find((e) => e.id === id);

  const inProgressCount = tasks.filter((t) => t.status === "In Progress").length;
  const doneCount = tasks.filter((t) => t.status === "Done").length;

  const filtered = search.trim()
    ? tasks.filter((t) => {
        const q = search.toLowerCase();
        const empName = getEmployee(t.employeeId)?.name.toLowerCase() ?? "";
        return (
          t.projectName.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          empName.includes(q)
        );
      })
    : tasks;

  const groupedProjects = Array.from(
    filtered.reduce((map, task) => {
      const existing = map.get(task.projectName) ?? [];
      existing.push(task);
      map.set(task.projectName, existing);
      return map;
    }, new Map<string, DailyTask[]>())
  );

  function renderStatusIcon(status: DailyTaskStatus) {
    if (status === "Done") return <CheckCircle2 className="w-3.5 h-3.5" />;
    if (status === "In Progress") return <Clock3 className="w-3.5 h-3.5" />;
    return <Circle className="w-3.5 h-3.5" />;
  }

  const canAssign = canEdit && (canManageAll ? employees.length > 0 : Boolean(user?.employeeId));

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#eef0fd] text-[#4353e8] text-[11px] font-semibold mb-2">
              <FolderKanban className="w-3.5 h-3.5" />
              Daily Proof of Work
            </span>
            <h2 className="text-2xl font-bold text-slate-800">Daily Work Backlog</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {canManageAll
                ? "Assign daily tasks per project to employees — only the assigned employee can update progress."
                : "Organize today's tasks per project, add multiple backlog lines at once, and track progress."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <FolderKanban className="w-4 h-4 text-[#4353e8]" />
              <span className="text-slate-500">Projects / Tasks:</span>
              <span className="font-bold text-slate-800">
                {projectSuggestions.length} Projects · {tasks.length} Tasks
              </span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <Clock3 className="w-4 h-4 text-amber-500" />
              <span className="text-slate-500">In Progress:</span>
              <span className="font-bold text-slate-800">{inProgressCount} Active</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f7fc] text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span className="text-slate-500">Completed:</span>
              <span className="font-bold text-slate-800">{doneCount} Done</span>
            </div>
          </div>
        </div>

        <BacklogIllustration className="w-48 h-32 shrink-0" />
      </div>

      {/* Single Clean Toolbar Card */}
      <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {!canManageAll && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#f5f7fc] border border-slate-200 text-xs font-semibold text-slate-700">
              <Lock className="w-3.5 h-3.5 text-[#4353e8]" />
              {user?.name || "My Backlog"}
            </div>
          )}
          {canManageAll && employees.length > 0 && (
            <select
              value={filterEmpId}
              onChange={(e) => setFilterEmpId(Number(e.target.value))}
              className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 min-w-48 focus:outline-none focus:border-[#4353e8]"
            >
              <option value={0}>All Employees</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} — {e.position}
                </option>
              ))}
            </select>
          )}
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#4353e8]"
          />
          {date !== today && (
            <button
              type="button"
              onClick={() => setDate(today)}
              className="px-3 py-2 rounded-xl bg-[#eef0fd] text-[#4353e8] text-xs font-semibold hover:bg-indigo-100 transition"
            >
              Today
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search project or task..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-[#4353e8]"
            />
          </div>

          {canAssign && (
            <>
              <button
                type="button"
                onClick={() => openAddModal("bulk")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#eef0fd] hover:bg-indigo-100 text-[#4353e8] text-xs font-semibold transition shrink-0"
              >
                <ListPlus className="w-4 h-4" />
                Bulk Add
              </button>
              <button
                type="button"
                onClick={() => openAddModal("single")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-xs transition shrink-0"
              >
                <Plus className="w-4 h-4" />
                Add Task
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Project-Grouped Backlog Cards */}
      {groupedProjects.length > 0 ? (
        <div className="space-y-4">
          {groupedProjects.map(([project, projectTasks]) => {
            const projDone = projectTasks.filter((t) => t.status === "Done").length;
            const projPct = Math.round((projDone / projectTasks.length) * 100);
            const isInlineOpen = inlineProject === project;

            return (
              <div key={project} className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#eef0fd] text-[#4353e8] flex items-center justify-center shrink-0">
                      <FolderKanban className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="text-sm font-bold text-slate-800 truncate">{project}</h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            projDone === projectTasks.length
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-[#eef0fd] text-[#4353e8]"
                          }`}
                        >
                          {projDone}/{projectTasks.length} Done ({projPct}%)
                        </span>
                      </div>
                      <div className="w-40 h-1.5 rounded-full bg-slate-200 mt-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            projDone === projectTasks.length ? "bg-emerald-500" : "bg-[#4353e8]"
                          }`}
                          style={{ width: `${projPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {canAssign && (
                    <button
                      type="button"
                      onClick={() => {
                        setInlineProject(isInlineOpen ? null : project);
                        setInlineTitle("");
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#4353e8]/40 text-xs font-semibold text-[#4353e8] transition shrink-0"
                    >
                      {isInlineOpen ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      {isInlineOpen ? "Close" : "Add task to project"}
                    </button>
                  )}
                </div>

                {isInlineOpen && (
                  <form
                    onSubmit={(e) => handleInlineAdd(e, project)}
                    className="px-5 py-3 bg-[#f8f9fd] border-b border-slate-100 flex flex-col sm:flex-row gap-2"
                  >
                    {canManageAll && filterEmpId === 0 && (
                      <select
                        value={targetEmpId}
                        onChange={(e) => setTargetEmpId(Number(e.target.value))}
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-[#4353e8]"
                      >
                        {employees.map((e) => (
                          <option key={e.id} value={e.id}>
                            Assign: {e.name}
                          </option>
                        ))}
                      </select>
                    )}
                    <input
                      type="text"
                      autoFocus
                      required
                      placeholder={`Add task to ${project} (press Enter to save)...`}
                      value={inlineTitle}
                      onChange={(e) => setInlineTitle(e.target.value)}
                      className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#4353e8]"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold transition shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Save Task
                    </button>
                  </form>
                )}

                <div className="divide-y divide-slate-100">
                  {projectTasks.map((task) => {
                    const emp = getEmployee(task.employeeId);
                    const empName = emp?.name || `Employee #${task.employeeId}`;
                    const isTaskOwner = Boolean(user?.employeeId && user.employeeId === task.employeeId);
                    const canDeleteTask = isTaskOwner && (!task.createdByUserId || task.createdByUserId === user?.id);

                    return (
                      <div
                        key={task.id}
                        className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#f8f9fd] transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {isTaskOwner ? (
                            <button
                              type="button"
                              onClick={() => handleCycleStatus(task)}
                              title="Click to cycle status: Todo -> In Progress -> Done"
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition shrink-0 ${STATUS_STYLE[task.status]}`}
                            >
                              {renderStatusIcon(task.status)}
                              {task.status}
                            </button>
                          ) : (
                            <span
                              title="Read-only: only the assigned employee can update status"
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold shrink-0 cursor-default ${READONLY_STATUS_STYLE[task.status]}`}
                            >
                              {renderStatusIcon(task.status)}
                              {task.status}
                            </span>
                          )}

                          <div className="min-w-0">
                            <p
                              className={`text-sm font-medium ${
                                task.status === "Done" ? "line-through text-slate-400" : "text-slate-800"
                              }`}
                            >
                              {task.title}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                              <span>{task.date}</span>
                              {task.createdByName && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                                  <UserCheck className="w-3 h-3 text-[#4353e8]" />
                                  Added by {task.createdByName}
                                  {task.createdByRole ? ` (${task.createdByRole})` : ""}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                          {canManageAll && (
                            <div className="flex items-center gap-2">
                              <EmployeeAvatar name={empName} id={task.employeeId} size="sm" />
                              <span className="text-xs font-medium text-slate-600">{empName}</span>
                            </div>
                          )}

                          {canDeleteTask ? (
                            <button
                              type="button"
                              onClick={() => handleDelete(task.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-medium transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          ) : !isTaskOwner ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-500 text-[11px] font-medium">
                              <Lock className="w-3 h-3" /> Read-only
                            </span>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-2xl p-10 text-center space-y-3 shadow-xs">
          <p className="text-xs text-slate-400">
            No daily backlog tasks recorded for {date}. Start by adding a task or importing multiple lines with Bulk Add.
          </p>
          {canAssign && (
            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => openAddModal("single")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold transition"
              >
                <Plus className="w-4 h-4" />
                Add First Task
              </button>
              <button
                type="button"
                onClick={() => openAddModal("bulk")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#eef0fd] hover:bg-indigo-100 text-[#4353e8] text-xs font-semibold transition"
              >
                <ListPlus className="w-4 h-4" />
                Bulk Add
              </button>
            </div>
          )}
        </div>
      )}

      {/* Unified Add / Bulk Add Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-100 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                {modalMode === "bulk" ? (
                  <ListPlus className="w-4 h-4 text-[#4353e8]" />
                ) : (
                  <Plus className="w-4 h-4 text-[#4353e8]" />
                )}
                {modalMode === "bulk" ? "Bulk Add Backlog Tasks" : "Add Backlog Task"}
              </h3>

              <div className="flex items-center gap-2">
                <div className="inline-flex p-0.5 rounded-lg bg-slate-100 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setModalMode("single")}
                    className={`px-2.5 py-1 rounded-md font-semibold transition ${
                      modalMode === "single" ? "bg-white text-[#4353e8] shadow-xs" : "text-slate-500"
                    }`}
                  >
                    Single
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalMode("bulk")}
                    className={`px-2.5 py-1 rounded-md font-semibold transition ${
                      modalMode === "bulk" ? "bg-white text-[#4353e8] shadow-xs" : "text-slate-500"
                    }`}
                  >
                    Bulk
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <form onSubmit={handleModalSubmit} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
                  {modalError}
                </div>
              )}

              <datalist id="project-suggestions">
                {projectSuggestions.map((proj) => (
                  <option key={proj} value={proj} />
                ))}
              </datalist>

              <div className={`grid gap-3 ${canManageAll ? "grid-cols-2" : "grid-cols-1"}`}>
                {canManageAll && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Assign To</label>
                    <select
                      value={targetEmpId}
                      onChange={(e) => setTargetEmpId(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                    >
                      {employees.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Project Name</label>
                <input
                  type="text"
                  list="project-suggestions"
                  required
                  autoFocus
                  placeholder="e.g. ShiftPay UI"
                  value={modalProject}
                  onChange={(e) => setModalProject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                />
                {projectSuggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {projectSuggestions.map((proj) => (
                      <button
                        key={proj}
                        type="button"
                        onClick={() => setModalProject(proj)}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition ${
                          modalProject === proj
                            ? "bg-[#4353e8] text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-[#4353e8]"
                        }`}
                      >
                        {proj}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {modalMode === "single" ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Task Description</label>
                  <input
                    type="text"
                    required
                    placeholder="What needs to be worked on today?"
                    value={modalTitle}
                    onChange={(e) => setModalTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#4353e8]"
                  />
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-600">
                      Backlog Tasks (one per line)
                    </label>
                    <span className="text-[11px] font-semibold text-[#4353e8]">
                      {bulkLines.length} {bulkLines.length === 1 ? "task" : "tasks"} ready
                    </span>
                  </div>
                  <textarea
                    rows={6}
                    required
                    placeholder={"Setup split-card login UI\nConnect PostgreSQL database\nVerify RBAC endpoints"}
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed focus:outline-none focus:bg-white focus:border-[#4353e8] resize-none"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Tip: Bullet prefixes like <code>-</code> or <code>1.</code> are automatically cleaned.
                  </p>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalSaving || (modalMode === "bulk" && bulkLines.length === 0)}
                  className="px-5 py-2.5 rounded-xl bg-[#4353e8] hover:bg-[#3645cf] text-white text-xs font-semibold shadow-xs transition disabled:opacity-50"
                >
                  {modalSaving
                    ? "Saving..."
                    : modalMode === "bulk"
                    ? `Save ${bulkLines.length || ""} ${bulkLines.length === 1 ? "Task" : "Tasks"}`
                    : "Save Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

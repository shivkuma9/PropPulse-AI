"use client";

import React, { useMemo, useState } from "react";
import { CalendarClock, CheckCircle2, Plus } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { FollowUpTask } from "@/types";

export default function FollowUpsPage() {
  const { state, addFollowUp, completeFollowUp } = useApp();
  const { user } = useAuth();
  const isExecutive = user?.role === "Sales Executive";

  const [leadId, setLeadId] = useState(state.leads[0]?.id || "");
  const [assignTo, setAssignTo] = useState(state.employees[0]?.name || "Aarav Patel");
  const [dueDate, setDueDate] = useState("2026-12-15");
  const [type, setType] = useState<FollowUpTask["type"]>("Call");
  const [notes, setNotes] = useState("");
  const [outcomes, setOutcomes] = useState<Record<string, string>>({});

  const visibleTasks = useMemo(() => {
    if (isExecutive && user?.name) {
      return state.followUps.filter((f) => f.assignTo === user.name);
    }
    return state.followUps;
  }, [state.followUps, isExecutive, user?.name]);

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    const lead = state.leads.find((l) => l.id === leadId);
    if (!lead) return;
    addFollowUp({
      leadId: lead.id,
      clientName: lead.name,
      assignTo,
      dueDate,
      type,
      status: "Pending",
      notes,
      outcome: "",
    });
    setNotes("");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Follow-Up Tracker</h1>
        <p className="text-sm text-slate-500">
          {isExecutive
            ? `Showing follow-up tasks assigned to ${user?.name}.`
            : "Assign follow-up tasks to executives and track pending, overdue, and completed calls/visits."}
        </p>
      </div>

      {!isExecutive && (
        <form
          onSubmit={handleAssign}
          className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-xs sm:grid-cols-5"
        >
          <select
            value={leadId}
            onChange={(e) => setLeadId(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2"
          >
            {state.leads.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} ({l.id})
              </option>
            ))}
          </select>
          <select
            value={assignTo}
            onChange={(e) => setAssignTo(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2"
          >
            {state.employees.map((e) => (
              <option key={e.id} value={e.name}>
                {e.name}
              </option>
            ))}
          </select>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as FollowUpTask["type"])}
            className="rounded-lg border border-slate-200 px-3 py-2"
          >
            {["Call", "Site Visit", "Meeting", "WhatsApp"].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" /> Assign Task
          </button>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Task instructions / notes..."
            className="rounded-lg border border-slate-200 px-3 py-2 sm:col-span-5"
          />
        </form>
      )}

      <div className="space-y-3">
        {visibleTasks.map((task) => (
          <div
            key={task.id}
            className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <CalendarClock
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  task.status === "Overdue"
                    ? "text-rose-600"
                    : task.status === "Completed"
                    ? "text-emerald-600"
                    : "text-amber-600"
                }`}
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {task.clientName}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                    {task.type}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      task.status === "Completed"
                        ? "bg-emerald-100 text-emerald-700"
                        : task.status === "Overdue"
                        ? "bg-rose-100 text-rose-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {task.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{task.notes}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Assigned to: {task.assignTo} • Due: {task.dueDate}
                </p>
                {task.outcome && (
                  <p className="mt-1 text-xs font-medium text-emerald-700">
                    Outcome: {task.outcome}
                  </p>
                )}
              </div>
            </div>

            {task.status !== "Completed" && (
              <div className="flex items-center gap-2">
                <input
                  value={outcomes[task.id] || ""}
                  onChange={(e) =>
                    setOutcomes((prev) => ({ ...prev, [task.id]: e.target.value }))
                  }
                  placeholder="Log outcome..."
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
                <button
                  onClick={() =>
                    completeFollowUp(task.id, outcomes[task.id] || "Completed")
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

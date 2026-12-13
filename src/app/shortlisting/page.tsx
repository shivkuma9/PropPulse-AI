"use client";

import React, { useState } from "react";
import { Trash2, Plus } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatINR } from "@/lib/format";
import { ShortlistStage } from "@/types";

const STAGES: ShortlistStage[] = [
  "Yet to Show",
  "Proposed",
  "Shortlisted",
  "Meeting Scheduled",
  "Finalized",
  "Dropped",
];

export default function ShortlistingPage() {
  const { state, addShortlist, updateShortlistStage, deleteShortlist } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [leadId, setLeadId] = useState(state.leads[0]?.id || "");
  const [propertyId, setPropertyId] = useState(state.properties[0]?.id || "");
  const [notes, setNotes] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const lead = state.leads.find((l) => l.id === leadId);
    const prop = state.properties.find((p) => p.id === propertyId);
    if (!lead || !prop) return;
    addShortlist({
      leadId: lead.id,
      clientName: lead.name,
      propertyId: prop.id,
      propertyTitle: `${prop.projectName} (${prop.unitNo})`,
      area: prop.area,
      price: prop.price,
      stage: "Yet to Show",
      matchScore: 85,
      assignTo: lead.assignTo,
      notes,
    });
    setModalOpen(false);
    setNotes("");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Client Shortlisting Board
          </h1>
          <p className="text-sm text-slate-500">
            Track client property shortlists across 6 stages from Yet to Show to Finalized.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" /> Shortlist Property
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {STAGES.map((stage) => {
          const items = state.shortlists.filter((s) => s.stage === stage);
          return (
            <div
              key={stage}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  {stage}
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                  {items.length}
                </span>
              </div>

              <div className="mt-3 space-y-3">
                {items.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-400">
                    No properties in {stage}
                  </p>
                ) : (
                  items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-900">
                            {item.clientName}
                          </div>
                          <div className="font-medium text-emerald-700">
                            {item.propertyTitle}
                          </div>
                        </div>
                        <button
                          onClick={() => deleteShortlist(item.id)}
                          className="rounded p-1 text-rose-500 hover:bg-rose-50"
                          title="Remove"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        {item.area} • {formatINR(item.price)} • {item.matchScore}% match
                      </div>
                      {item.notes && (
                        <p className="mt-1.5 text-[11px] text-slate-600">{item.notes}</p>
                      )}
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-slate-400">
                          {item.assignTo}
                        </span>
                        <select
                          value={item.stage}
                          onChange={(e) =>
                            updateShortlistStage(
                              item.id,
                              e.target.value as ShortlistStage
                            )
                          }
                          className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700"
                        >
                          {STAGES.map((st) => (
                            <option key={st} value={st}>
                              Move to: {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAdd}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-base font-bold text-slate-900">Shortlist Property</h2>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">Client / Lead</label>
                <select
                  value={leadId}
                  onChange={(e) => setLeadId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                >
                  {state.leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.id})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">Property</label>
                <select
                  value={propertyId}
                  onChange={(e) => setPropertyId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                >
                  {state.properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.projectName} ({p.unitNo}) — {formatINR(p.price)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Add to Board
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

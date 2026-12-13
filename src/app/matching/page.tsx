"use client";

import React, { useMemo, useState } from "react";
import { Sparkles, CheckCircle2, Search } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatINR } from "@/lib/format";
import { Lead, Property } from "@/types";

function scoreMatch(lead: Lead, prop: Property) {
  let score = 35;
  const factors: string[] = [];

  if (lead.businessType === prop.category) {
    score += 30;
    factors.push(`Category: ${prop.category}`);
  }
  if (
    lead.residentialStructure &&
    prop.residentialStructure &&
    lead.residentialStructure.toLowerCase() === prop.residentialStructure.toLowerCase()
  ) {
    score += 20;
    factors.push(`Structure: ${prop.residentialStructure}`);
  }
  const req = lead.projectRequirement.toLowerCase();
  if (
    req.includes(prop.area.toLowerCase()) ||
    req.includes(prop.projectName.toLowerCase())
  ) {
    score += 15;
    factors.push(`Location: ${prop.area}`);
  }

  return { score: Math.min(100, score), factors };
}

export default function SmartMatchingPage() {
  const { state, addShortlist } = useApp();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [justShortlisted, setJustShortlisted] = useState<string | null>(null);

  const matches = useMemo(() => {
    const pairs: {
      lead: Lead;
      property: Property;
      score: number;
      factors: string[];
    }[] = [];

    state.leads.forEach((lead) => {
      if (categoryFilter !== "All" && lead.businessType !== categoryFilter) return;
      state.properties
        .filter((p) => p.status === "Active")
        .forEach((prop) => {
          const { score, factors } = scoreMatch(lead, prop);
          if (score >= 50) {
            pairs.push({ lead, property: prop, score, factors });
          }
        });
    });

    return pairs
      .filter((m) => {
        if (!search) return true;
        const q = search.toLowerCase();
        return `${m.lead.name} ${m.property.projectName} ${m.property.area}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => b.score - a.score);
  }, [state.leads, state.properties, categoryFilter, search]);

  const handleShortlist = (lead: Lead, prop: Property, score: number) => {
    addShortlist({
      leadId: lead.id,
      clientName: lead.name,
      propertyId: prop.id,
      propertyTitle: `${prop.projectName} (${prop.unitNo})`,
      area: prop.area,
      price: prop.price,
      stage: "Shortlisted",
      matchScore: score,
      assignTo: lead.assignTo,
      notes: `Auto-matched (${score}%) from Smart Matching`,
    });
    setJustShortlisted(`${lead.id}-${prop.id}`);
    setTimeout(() => setJustShortlisted(null), 2500);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Smart Property Matching</h1>
        <p className="text-sm text-slate-500">
          Automatically matches active client leads against available inventory with compatibility scores.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client, project, or locality..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-8 pr-3 text-xs focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
        >
          <option value="All">All Categories</option>
          {state.masters.propertyCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {matches.map(({ lead, property, score, factors }) => {
          const key = `${lead.id}-${property.id}`;
          const alreadyShortlisted = state.shortlists.some(
            (s) => s.leadId === lead.id && s.propertyId === property.id
          );
          return (
            <div
              key={key}
              className="card-interactive rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-emerald-700">
                    {lead.name} ({lead.id})
                  </div>
                  <h2 className="mt-0.5 text-sm font-bold text-slate-900">
                    {property.projectName} • {property.unitNo}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {property.area} • {property.residentialStructure} •{" "}
                    {formatINR(property.price)}
                    {property.transactionType !== "Sale" ? "/mo" : ""}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 whitespace-nowrap">
                  <Sparkles className="h-3 w-3" />
                  {score}% Match
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {factors.map((f) => (
                  <span
                    key={f}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700"
                  >
                    ✓ {f}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-[11px] text-slate-400">
                  Assigned: {lead.assignTo}
                </span>
                {alreadyShortlisted || justShortlisted === key ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Shortlisted
                  </span>
                ) : (
                  <button
                    onClick={() => handleShortlist(lead, property, score)}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Shortlist Property
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

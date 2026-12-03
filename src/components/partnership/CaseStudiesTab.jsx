import React from "react";
import { Plus } from "lucide-react";
import useCaseStudies from "@/hooks/useCaseStudies";
import CaseStudyCard from "./CaseStudyCard";

/** Partnership workspace: case studies built from problem, strategy and results. */
export default function CaseStudiesTab() {
  const { items, loading, addStudy, updateStudy, deleteStudy } = useCaseStudies();

  const remove = (study) => {
    if (window.confirm(`Delete "${study.title || "this case study"}"?`)) deleteStudy(study.id);
  };

  return (
    <div className="fade-in">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a857c]">Case studies</p>
      <h1 className="mt-2 text-3xl leading-tight text-[#1a1a1a] sm:text-4xl">
        The problem, what we did, what it produced
      </h1>
      <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-[#6b6b6b]">
        One study per client. Name the specific problem first, then our strategy, then the results that came from it.
      </p>

      <div className="mt-6 flex justify-end">
        <button
          onClick={addStudy}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#619e80] px-4 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> New case study
        </button>
      </div>

      {loading ? (
        <div className="mt-10 flex justify-center">
          <div className="h-7 w-7 animate-spin rounded-full border-4 border-[#e5e2dc] border-t-[#619e80]" />
        </div>
      ) : items.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-[#e5e2dc] px-4 py-12 text-center text-[15px] text-[#6b6b6b]">
          No case studies yet. Add the first one.
        </p>
      ) : (
        <div className="mt-6 space-y-5">
          {items.map((study, i) => (
            <CaseStudyCard
              key={study.id}
              study={study}
              index={i}
              onSave={(patch) => updateStudy(study.id, patch)}
              onDelete={() => remove(study)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
import React, { useState } from "react";
import { Trash2 } from "lucide-react";

const FIELDS = [
  { key: "problem", label: "The problem", placeholder: "What was specifically going wrong for them…" },
  { key: "strategy", label: "Our strategy", placeholder: "What we did about it…" },
  { key: "results", label: "The results", placeholder: "What that produced…" },
];

/** One case study: name plus problem, strategy and results, saving on blur. */
export default function CaseStudyCard({ study, index, onSave, onDelete }) {
  const [draft, setDraft] = useState({
    title: study.title || "",
    problem: study.problem || "",
    strategy: study.strategy || "",
    results: study.results || "",
  });

  const commit = (key) => {
    if (draft[key] === (study[key] || "")) return;
    onSave({ [key]: draft[key] });
  };

  const set = (key) => (e) => setDraft((d) => ({ ...d, [key]: e.target.value }));

  return (
    <article className="rounded-2xl border border-[#e5e2dc] bg-[#faf9f7] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-[#619e80]">
            Case study {String(index + 1).padStart(2, "0")}
          </p>
          <input
            value={draft.title}
            onChange={set("title")}
            onBlur={() => commit("title")}
            placeholder="Client or project name"
            className="mt-1.5 w-full bg-transparent text-xl leading-tight text-[#1a1a1a] outline-none placeholder:text-[#b5b0a6] sm:text-2xl"
          />
        </div>
        <button
          onClick={onDelete}
          className="rounded-md p-1.5 text-[#9a9a9a] transition-colors hover:bg-[#fdece8] hover:text-[#b0532f]"
          aria-label="Delete case study"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 divide-y divide-[#efece8]">
        {FIELDS.map((field) => (
          <div key={field.key} className="py-3.5 first:pt-0 last:pb-0">
            <label className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#6b6b6b]">
              {field.label}
            </label>
            <textarea
              value={draft[field.key]}
              onChange={set(field.key)}
              onBlur={() => commit(field.key)}
              placeholder={field.placeholder}
              rows={3}
              className="mt-1.5 w-full resize-none rounded-lg border border-[#e5e2dc] bg-white px-3 py-2 text-[14px] leading-relaxed text-[#1a1a1a] outline-none transition-colors placeholder:text-[#b5b0a6] focus:border-[#619e80]"
            />
          </div>
        ))}
      </div>
    </article>
  );
}
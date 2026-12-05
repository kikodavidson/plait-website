import React from "react";
import { X } from "lucide-react";
import { FIELD_LABELS } from "@/lib/swipeOptions";
import { isImageUrl } from "@/lib/thumbnail";

const DETAIL_FIELDS = [
  "platform",
  "creative_format",
  "concept",
  "hook",
  "angle_type",
  "structure",
  "business_type",
  "talent",
  "setting",
  "edit_style",
  "energy",
];

const show = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean).join(" · ");
  return value || "";
};

/** Public swipe detail: the creative plus its breakdown, no editing. */
export default function PublicSwipeDetail({ swipe, onClose }) {
  const rows = DETAIL_FIELDS.map((key) => ({
    key,
    label: FIELD_LABELS[key] || key,
    value: show(swipe[key]),
  })).filter((r) => r.value);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#efece8] px-4 py-3">
          <p className="text-[15px] font-bold text-[#1a1a1a]">{swipe.source_brand || "Swipe"}</p>
          <button onClick={onClose} className="rounded-md p-1 text-[#6b6b6b] hover:bg-[#f4f2ef]" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="flex items-center justify-center bg-black">
            {isImageUrl(swipe.file) ? (
              <img src={swipe.file} alt={swipe.source_brand || ""} className="max-h-[52vh] w-full object-contain" />
            ) : (
              <video src={swipe.file} poster={swipe.thumbnail} controls playsInline className="max-h-[52vh] w-full object-contain" />
            )}
          </div>

          <div className="px-5 py-5">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {rows.map((row) => (
                <div key={row.key}>
                  <dt className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#9a9a9a]">{row.label}</dt>
                  <dd className="mt-0.5 text-[14px] leading-relaxed text-[#1a1a1a]">{row.value}</dd>
                </div>
              ))}
            </dl>

            {swipe.why_it_works && (
              <div className="mt-5 rounded-xl border border-[#e5e2dc] bg-[#faf9f7] p-4">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#619e80]">Why it works</p>
                <p className="mt-1.5 whitespace-pre-line text-[14px] leading-relaxed text-[#3a3a3a]">{swipe.why_it_works}</p>
              </div>
            )}

            {swipe.source_url && (
              <a
                href={swipe.source_url}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block text-[13px] font-semibold text-[#3d6b52] underline"
              >
                View the original
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
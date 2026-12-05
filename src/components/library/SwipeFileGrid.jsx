import React from "react";
import { Film } from "lucide-react";

/** Public grid of swipes inside a shared swipe file. */
export default function SwipeFileGrid({ swipes, onSelect }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {swipes.map((s) => (
        <button
          key={s.id}
          onClick={() => onSelect(s)}
          className="group overflow-hidden rounded-xl border border-[#efece8] bg-white text-left transition-shadow hover:shadow-md"
        >
          <div className="aspect-square overflow-hidden bg-black">
            {s.thumbnail ? (
              <img
                src={s.thumbnail}
                alt={s.source_brand || ""}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Film className="h-8 w-8 text-white/20" />
              </div>
            )}
          </div>
          <div className="px-3 py-2.5">
            <p className="truncate text-[14px] font-bold text-[#1a1a1a]">{s.source_brand || "Untitled"}</p>
            <p className="mt-0.5 truncate text-[12px] text-[#8a857c]">
              {[s.creative_format, Array.isArray(s.concept) ? s.concept[0] : s.concept].filter(Boolean).join(" · ") || "—"}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}
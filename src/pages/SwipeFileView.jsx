import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import SwipeFileGrid from "@/components/library/SwipeFileGrid";
import PublicSwipeDetail from "@/components/library/PublicSwipeDetail";

const LOGO = "https://media.base44.com/images/public/6a1928801eca8e11c3594ddb/9d04dda84_logos3000x3000px1.png";

/** Public swipe file page: opens with no login from a share code. */
export default function SwipeFileView() {
  const { code } = useParams();
  const [state, setState] = useState({ loading: true, file: null });
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => document.head.removeChild(meta);
  }, []);

  useEffect(() => {
    let alive = true;
    setState({ loading: true, file: null });
    base44.functions
      .invoke("getSwipeFileByCode", { code })
      .then((res) => {
        if (alive) setState({ loading: false, file: res.data && !res.data.error ? res.data : null });
      })
      .catch(() => {
        if (alive) setState({ loading: false, file: null });
      });
    return () => {
      alive = false;
    };
  }, [code]);

  useEffect(() => {
    if (state.loading || state.file) return;
    const meta = document.createElement("meta");
    meta.name = "prerender-status-code";
    meta.content = "404";
    document.head.appendChild(meta);
    return () => document.head.removeChild(meta);
  }, [state.loading, state.file]);

  if (state.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0]">
        <div className="h-7 w-7 animate-spin rounded-full border-4 border-[#e5e2dc] border-t-[#619e80]" />
      </div>
    );
  }

  if (!state.file) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-[#F7F5F0] px-6 text-center">
        <p className="text-[18px] font-bold text-[#1a1a1a]">This swipe file link isn't available.</p>
        <p className="text-[14px] text-[#6b6b6b]">The link may have changed, or the file was removed.</p>
      </div>
    );
  }

  const swipes = state.file.swipes || [];

  return (
    <div className="min-h-screen bg-[#F7F5F0]">
      <header className="border-b border-[#efece8] bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-2.5 px-5 py-4 sm:px-8">
          <img src={LOGO} alt="PLAIT" className="h-7 w-7 rounded object-contain" />
          <span className="text-[13px] font-extrabold uppercase tracking-[0.2em] text-[#1a1a1a]">Swipe file</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-24 pt-10 sm:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a857c]">Prepared for</p>
        <h1 className="mt-1.5 text-3xl leading-tight text-[#1a1a1a] sm:text-4xl">{state.file.name}</h1>
        {state.file.note && (
          <p className="mt-2 max-w-2xl whitespace-pre-line text-[15px] leading-relaxed text-[#6b6b6b]">
            {state.file.note}
          </p>
        )}
        <p className="mt-3 text-[13px] text-[#9a9a9a]">
          {swipes.length} {swipes.length === 1 ? "swipe" : "swipes"}
        </p>

        {swipes.length === 0 ? (
          <p className="mt-8 rounded-xl border border-dashed border-[#e5e2dc] px-4 py-12 text-center text-[15px] text-[#6b6b6b]">
            No swipes in this file yet.
          </p>
        ) : (
          <div className="mt-6">
            <SwipeFileGrid swipes={swipes} onSelect={setSelected} />
          </div>
        )}
      </main>

      {selected && <PublicSwipeDetail swipe={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
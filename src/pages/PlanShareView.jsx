import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import AngleSection from "@/components/portal/AngleSection";
import { WavesShaderBackground } from "@/components/ui/waves-shader-background";

const LOGO = "https://media.base44.com/images/public/6a1928801eca8e11c3594ddb/9d04dda84_logos3000x3000px1.png";

/** Public plan page: opens with no login from a share code. */
export default function PlanShareView() {
  const { code } = useParams();
  const [state, setState] = useState({ loading: true, data: null });

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => document.head.removeChild(meta);
  }, []);

  useEffect(() => {
    let alive = true;
    setState({ loading: true, data: null });
    base44.functions
      .invoke("getPlanByCode", { code })
      .then((res) => {
        const data = res.data && !res.data.error ? res.data : null;
        if (alive) setState({ loading: false, data });
      })
      .catch(() => {
        if (alive) setState({ loading: false, data: null });
      });
    return () => {
      alive = false;
    };
  }, [code]);

  useEffect(() => {
    if (state.loading || state.data) return;
    const meta = document.createElement("meta");
    meta.name = "prerender-status-code";
    meta.content = "404";
    document.head.appendChild(meta);
    return () => document.head.removeChild(meta);
  }, [state.loading, state.data]);

  if (state.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="h-7 w-7 animate-spin rounded-full border-4 border-white/15 border-t-white" />
      </div>
    );
  }

  if (!state.data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-black px-6 text-center">
        <p className="text-[18px] font-bold text-white">This plan link isn't available.</p>
        <p className="text-[14px] text-white/50">The link may have changed, or the plan was removed.</p>
      </div>
    );
  }

  const { plan, client, angles = [], blocks = [], examples = [] } = state.data;
  const period = [plan.month, plan.year].filter(Boolean).join(" ");

  return (
    <div className="relative min-h-screen bg-black">
      <div className="fixed inset-0 pointer-events-none" aria-hidden="true">
        <WavesShaderBackground className="absolute inset-0" />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      <header className="relative z-10 border-b border-white/10 bg-black/60">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-4 sm:px-8">
          <img src={LOGO} alt="PLAIT" className="h-7 w-7 rounded object-contain" />
          <span className="text-[13px] font-extrabold uppercase tracking-[0.2em] text-white">Gameplan</span>
          {client?.name && (
            <span className="ml-auto text-[13px] font-semibold text-white/60">{client.name}</span>
          )}
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-5 pb-24 pt-10 sm:px-8">
        <div className="flex flex-wrap items-center gap-3">
          {period && (
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-white/70">
              {period}
            </span>
          )}
          {plan.strategy_status && (
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-white/70">
              {plan.strategy_status}
            </span>
          )}
        </div>

        {plan.headline && (
          <h1 className="mt-4 text-3xl leading-tight text-white sm:text-4xl">{plan.headline}</h1>
        )}
        {plan.strategy_note && (
          <p className="mt-3 max-w-2xl whitespace-pre-line text-[15px] leading-relaxed text-white/60">
            {plan.strategy_note}
          </p>
        )}

        <div className="mt-8 space-y-4">
          {angles.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/15 px-4 py-12 text-center text-[15px] text-white/50">
              No angles in this plan yet.
            </p>
          ) : (
            angles.map((angle, i) => (
              <AngleSection
                key={angle.id}
                angle={angle}
                blocks={blocks}
                examples={examples}
                defaultOpen={i === 0}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
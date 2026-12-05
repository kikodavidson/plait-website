import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link2, Check } from "lucide-react";

const CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";

const makeCode = () => {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => CHARS[b % CHARS.length]).join("");
};

/** Generates and copies the password-free client link for a plan. */
export default function PlanShareLink({ plan, onCode }) {
  const [code, setCode] = useState(plan.share_code || "");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const url = code ? `${window.location.origin}/p/${code}` : "";

  const copy = async () => {
    setBusy(true);
    try {
      let active = code;
      if (!active) {
        active = makeCode();
        await base44.entities.Plan.update(plan.id, { share_code: active });
        setCode(active);
        onCode?.(active);
      }
      await navigator.clipboard.writeText(`${window.location.origin}/p/${active}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (e) {
      console.error(e);
    }
    setBusy(false);
  };

  return (
    <div className="flex items-center gap-2">
      {url && (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-white/50 hover:text-white underline truncate max-w-[220px]"
        >
          {url.replace(/^https?:\/\//, "")}
        </a>
      )}
      <button
        onClick={copy}
        disabled={busy}
        className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white border border-white/15 hover:border-white/30 rounded-full px-4 py-2 disabled:opacity-50"
      >
        {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
        {copied ? "Link copied" : busy ? "Working…" : "Copy client link"}
      </button>
    </div>
  );
}
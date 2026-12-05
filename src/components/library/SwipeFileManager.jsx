import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Check, Copy, ExternalLink, Loader2, Plus, Trash2, X } from "lucide-react";

const CODE_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";
const newCode = () =>
  Array.from({ length: 8 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");

/** Admin: create swipe files, pick which swipes they hold, and copy their public links. */
export default function SwipeFileManager({ open, onClose, swipes }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    base44.entities.SwipeFile
      .list("-created_date")
      .then((rows) => {
        setFiles(rows);
        setActiveId((prev) => prev || (rows[0] ? rows[0].id : null));
      })
      .finally(() => setLoading(false));
  }, [open]);

  if (!open) return null;

  const active = files.find((f) => f.id === activeId) || null;

  const patch = async (id, data) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...data } : f)));
    await base44.entities.SwipeFile.update(id, data);
  };

  const create = async () => {
    setBusy(true);
    try {
      const created = await base44.entities.SwipeFile.create({
        name: "New swipe file",
        code: newCode(),
        swipe_ids: [],
      });
      setFiles((prev) => [created, ...prev]);
      setActiveId(created.id);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (file) => {
    if (!window.confirm(`Delete "${file.name}"? The public link will stop working.`)) return;
    await base44.entities.SwipeFile.delete(file.id);
    setFiles((prev) => prev.filter((f) => f.id !== file.id));
    setActiveId((prev) => (prev === file.id ? null : prev));
  };

  const toggle = (swipeId) => {
    if (!active) return;
    const ids = active.swipe_ids || [];
    const next = ids.includes(swipeId) ? ids.filter((i) => i !== swipeId) : [...ids, swipeId];
    patch(active.id, { swipe_ids: next });
  };

  const link = active ? `${window.location.origin}/s/${active.code}` : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      window.prompt("Copy this link", link);
    }
  };

  const selectedIds = active?.swipe_ids || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:flex-row">
        <aside className="flex w-full shrink-0 flex-col border-b border-[#efece8] bg-[#faf9f7] sm:w-60 sm:border-b-0 sm:border-r">
          <div className="flex items-center justify-between px-4 py-3">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#6b6b6b]">Swipe files</p>
            <button
              onClick={create}
              disabled={busy}
              className="rounded-full bg-[#619e80] p-1.5 text-white hover:opacity-90 disabled:opacity-50"
              aria-label="New swipe file"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <div className="max-h-40 flex-1 overflow-y-auto px-2 pb-3 sm:max-h-none">
            {loading ? (
              <div className="flex justify-center py-6">
                <Loader2 className="h-4 w-4 animate-spin text-[#9a9a9a]" />
              </div>
            ) : files.length === 0 ? (
              <p className="px-2 py-4 text-[13px] text-[#9a9a9a]">No files yet. Create one.</p>
            ) : (
              files.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setActiveId(f.id)}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13.5px] transition-colors ${
                    f.id === activeId ? "bg-[#eef5f1] font-semibold text-[#3d6b52]" : "text-[#3a3a3a] hover:bg-[#f2f0ec]"
                  }`}
                >
                  <span className="flex-1 truncate">{f.name}</span>
                  <span className="text-[11px] text-[#9a9a9a]">{(f.swipe_ids || []).length}</span>
                </button>
              ))
            )}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-[#efece8] px-4 py-3">
            <p className="text-[13px] font-semibold text-[#1a1a1a]">Share a swipe file</p>
            <button onClick={onClose} className="rounded-md p-1 text-[#6b6b6b] hover:bg-[#f4f2ef]" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>

          {!active ? (
            <div className="flex flex-1 items-center justify-center px-6 text-center text-[14px] text-[#6b6b6b]">
              Create a swipe file to give someone a public link.
            </div>
          ) : (
            <>
              <div className="space-y-3 border-b border-[#efece8] px-4 py-4">
                <div className="flex items-start justify-between gap-3">
                  <input
                    key={`${active.id}-name`}
                    defaultValue={active.name}
                    onBlur={(e) => {
                      const v = e.target.value.trim();
                      if (v && v !== active.name) patch(active.id, { name: v });
                    }}
                    placeholder="Who is this for?"
                    className="w-full bg-transparent text-xl leading-tight text-[#1a1a1a] outline-none placeholder:text-[#b5b0a6]"
                  />
                  <button
                    onClick={() => remove(active)}
                    className="rounded-md p-1.5 text-[#9a9a9a] hover:bg-[#fdece8] hover:text-[#b0532f]"
                    aria-label="Delete swipe file"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <input
                  key={`${active.id}-note`}
                  defaultValue={active.note || ""}
                  onBlur={(e) => {
                    const v = e.target.value.trim();
                    if (v !== (active.note || "")) patch(active.id, { note: v });
                  }}
                  placeholder="Optional intro line for the public page"
                  className="w-full rounded-lg border border-[#e5e2dc] px-3 py-2 text-[13.5px] outline-none focus:border-[#619e80]"
                />

                <div className="flex items-center gap-2">
                  <input
                    readOnly
                    value={link}
                    onFocus={(e) => e.target.select()}
                    className="min-w-0 flex-1 rounded-lg border border-[#e5e2dc] bg-[#faf9f7] px-3 py-2 text-[13px] text-[#3a3a3a]"
                  />
                  <button
                    onClick={copy}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2d2d2d] px-3.5 py-2 text-[12px] font-bold text-white hover:opacity-90"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <a
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-[#e5e2dc] p-2 text-[#3a3a3a] hover:bg-[#f4f2ef]"
                    aria-label="Open public link"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
                <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#6b6b6b]">
                  In this file · {selectedIds.length}
                </p>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
                  {swipes.map((s) => {
                    const on = selectedIds.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        onClick={() => toggle(s.id)}
                        className={`relative aspect-square overflow-hidden rounded-lg bg-black ring-2 transition-all ${
                          on ? "ring-[#619e80]" : "ring-transparent opacity-60 hover:opacity-100"
                        }`}
                        title={s.source_brand || "Swipe"}
                      >
                        {s.thumbnail ? (
                          <img src={s.thumbnail} alt="" className="h-full w-full object-cover" />
                        ) : null}
                        {on && (
                          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#619e80]">
                            <Check className="h-3 w-3 text-white" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
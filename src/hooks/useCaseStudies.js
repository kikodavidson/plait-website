import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

const WORKSPACE = "partnership";

/** Case studies for the partnership workspace: load, add, edit, delete. */
export default function useCaseStudies() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const page = await base44.entities.CaseStudy.filter(
        { workspace: WORKSPACE },
        { sort: "created_date" }
      );
      if (!alive) return;
      setItems(page.items || []);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const addStudy = useCallback(async () => {
    const created = await base44.entities.CaseStudy.create({
      workspace: WORKSPACE,
      title: "Untitled case study",
    });
    setItems((prev) => [...prev, created]);
    return created;
  }, []);

  const updateStudy = useCallback(async (id, patch) => {
    setItems((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    await base44.entities.CaseStudy.update(id, patch);
  }, []);

  const deleteStudy = useCallback(async (id) => {
    setItems((prev) => prev.filter((s) => s.id !== id));
    await base44.entities.CaseStudy.delete(id);
  }, []);

  return { items, loading, addStudy, updateStudy, deleteStudy };
}
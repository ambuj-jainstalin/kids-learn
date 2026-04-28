import { useEffect, useMemo, useState } from "react";
import type { Activity } from "@kidz-learn/shared";
import type { AdminActivity, AdminAgeTier, AdminModule } from "../adminTypes";
import { TemplateForm } from "./TemplateForm";
import { ActivityPreview } from "./ActivityPreview";

const ACTIVITY_TYPES = [
  "see-hear-sequence", "count-see-hear", "tap-play-number", "find-number",
  "match-quantity", "order-number", "missing-number", "song-loop",
  "object-identify", "color-match", "shape-hunt", "phonics-sound-match",
  "counting", "number-pick", "letter-sound", "letter-object",
  "shape-tap", "shape-match", "color-tap", "color-pick",
  "object-tap", "object-pick", "song-player",
];

interface ModuleEditorProps {
  apiBase: string;
  categoryId: string;
  module: AdminModule | null;
  ageTiers: AdminAgeTier[];
  onSaveModule: (moduleId: string, payload: {
    title: string; description: string; color: string; order: number; ageTierIds: string[];
  }) => Promise<void>;
  onDeleteModule: (moduleId: string) => Promise<void>;
  onCreateActivity: (moduleId: string) => Promise<void>;
  onSaveActivity: (activityId: string, payload: {
    title: string; description: string; type: string; color: string; content: Record<string, unknown>;
  }) => Promise<void>;
  onDeleteActivity: (activityId: string) => Promise<void>;
}

export function ModuleEditor(props: ModuleEditorProps) {
  const { apiBase, categoryId, module, ageTiers, onSaveModule, onDeleteModule, onCreateActivity, onSaveActivity, onDeleteActivity } = props;
  const [activityId, setActivityId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [moduleDraft, setModuleDraft] = useState({
    title: "", description: "", color: "#FFC94A", order: 1, ageTierIds: [] as string[],
  });
  const [activityDraft, setActivityDraft] = useState({
    title: "", description: "", color: "#FF8A65", type: "see-hear-sequence", content: {} as Record<string, unknown>,
  });

  useEffect(() => {
    if (!module) return;
    setModuleDraft({
      title: module.title, description: module.description, color: module.color,
      order: module.order,
      ageTierIds: module.ageTierIdsJson ? JSON.parse(module.ageTierIdsJson) as string[] : [],
    });
    setActivityId(module.activities[0]?.id ?? null);
  }, [module]);

  const selectedActivity = useMemo(() => {
    if (!module || !activityId) return null;
    return module.activities.find((a) => a.id === activityId) ?? null;
  }, [module, activityId]);

  useEffect(() => {
    if (!selectedActivity) return;
    let content: Record<string, unknown> = {};
    try { content = JSON.parse(selectedActivity.contentJson) as Record<string, unknown>; } catch { content = {}; }
    setActivityDraft({
      title: selectedActivity.title, description: selectedActivity.description,
      color: selectedActivity.color, type: selectedActivity.type, content,
    });
  }, [selectedActivity]);

  if (!module) {
    return (
      <div className="ad-empty">
        <div className="ad-empty-icon">👈</div>
        <div className="ad-empty-title">Select a module</div>
        <div className="ad-empty-sub">Choose a module from the list to edit its details, age groups, and activities.</div>
      </div>
    );
  }

  const toggleAgeTier = (id: string) => {
    setModuleDraft((prev) => ({
      ...prev,
      ageTierIds: prev.ageTierIds.includes(id) ? prev.ageTierIds.filter((x) => x !== id) : [...prev.ageTierIds, id],
    }));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Module fields */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ad-muted)", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 12 }}>
          Module Details
        </div>
        <div style={{ display: "grid", gap: 12 }}>
          <div className="ad-form-row">
            <label className="ad-form-label">Title</label>
            <input className="ad-input" value={moduleDraft.title} onChange={(e) => setModuleDraft((p) => ({ ...p, title: e.target.value }))} />
          </div>
          <div className="ad-form-row">
            <label className="ad-form-label">Description</label>
            <input className="ad-input" value={moduleDraft.description} onChange={(e) => setModuleDraft((p) => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="ad-form-grid">
            <div className="ad-form-row">
              <label className="ad-form-label">Color</label>
              <div className="ad-color-row">
                <input type="color" className="ad-color-input" value={moduleDraft.color} onChange={(e) => setModuleDraft((p) => ({ ...p, color: e.target.value }))} />
                <input className="ad-input" value={moduleDraft.color} onChange={(e) => setModuleDraft((p) => ({ ...p, color: e.target.value }))} style={{ fontFamily: "monospace" }} />
              </div>
            </div>
            <div className="ad-form-row">
              <label className="ad-form-label">Order</label>
              <input className="ad-input" type="number" value={moduleDraft.order} onChange={(e) => setModuleDraft((p) => ({ ...p, order: Number(e.target.value) }))} />
            </div>
          </div>
          <div className="ad-form-row">
            <label className="ad-form-label">Age Groups</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
              {ageTiers.map((tier) => (
                <label key={tier.id} className="ad-checkbox-label" style={{ padding: "5px 10px", border: "1px solid var(--ad-border)", borderRadius: 8, cursor: "pointer", background: moduleDraft.ageTierIds.includes(tier.id) ? "rgba(45,212,191,0.1)" : "transparent", borderColor: moduleDraft.ageTierIds.includes(tier.id) ? "var(--ad-teal)" : "var(--ad-border)" }}>
                  <input type="checkbox" checked={moduleDraft.ageTierIds.includes(tier.id)} onChange={() => toggleAgeTier(tier.id)} />
                  {tier.rangeLabel}
                </label>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="ad-btn ad-btn-primary" type="button" onClick={() => onSaveModule(module.id, moduleDraft)}>
              💾 Save Module
            </button>
            <button className="ad-btn ad-btn-danger" type="button" onClick={() => onDeleteModule(module.id)}>
              🗑️ Delete
            </button>
          </div>
        </div>
      </div>

      <hr className="ad-divider" />

      {/* Activities */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ad-muted)", textTransform: "uppercase", letterSpacing: "0.6px" }}>
            Activities ({module.activities.length})
          </div>
          <button className="ad-btn ad-btn-primary ad-btn-sm" type="button" onClick={() => onCreateActivity(module.id)}>
            + Add Activity
          </button>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
          {module.activities.map((activity: AdminActivity) => (
            <button
              key={activity.id}
              type="button"
              onClick={() => setActivityId(activity.id)}
              className={`ad-activity-chip ${activity.id === selectedActivity?.id ? "active" : ""}`}
            >
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: activity.color, flexShrink: 0 }} />
              {activity.title}
            </button>
          ))}
        </div>

        {selectedActivity && (
          <div style={{ display: "grid", gap: 12, background: "rgba(255,255,255,0.02)", border: "1px solid var(--ad-border)", borderRadius: 12, padding: 14 }}>
            <div className="ad-form-row">
              <label className="ad-form-label">Activity Title</label>
              <input className="ad-input" value={activityDraft.title} onChange={(e) => setActivityDraft((p) => ({ ...p, title: e.target.value }))} />
            </div>
            <div className="ad-form-row">
              <label className="ad-form-label">Activity Type</label>
              <select className="ad-select" value={activityDraft.type} onChange={(e) => setActivityDraft((p) => ({ ...p, type: e.target.value }))}>
                {ACTIVITY_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <TemplateForm
              apiBase={apiBase}
              activityType={activityDraft.type}
              content={activityDraft.content}
              onChange={(next) => setActivityDraft((p) => ({ ...p, content: next }))}
            />

            <button
              className="ad-btn ad-btn-primary"
              type="button"
              onClick={() => onSaveActivity(selectedActivity.id, activityDraft)}
            >
              💾 Save Activity
            </button>
            <button
              className="ad-btn ad-btn-danger"
              type="button"
              onClick={async () => {
                await onDeleteActivity(selectedActivity.id);
                setActivityId(null);
              }}
            >
              🗑️ Delete Activity
            </button>
            <button
              className="ad-btn ad-btn-ghost"
              type="button"
              onClick={() => setPreviewMode((value) => !value)}
            >
              {previewMode ? "✏️ Edit Mode" : "👀 Preview Mode"}
            </button>

            {previewMode && (
              <ActivityPreview
                categoryId={categoryId}
                activity={{
                  id: selectedActivity.id,
                  type: activityDraft.type as Activity["type"],
                  title: activityDraft.title,
                  description: activityDraft.description,
                  color: activityDraft.color,
                  order: selectedActivity.order,
                  content: {
                    ...(activityDraft.content as unknown as Activity["content"]),
                    prompt: String(activityDraft.content.prompt ?? "")
                  }
                }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

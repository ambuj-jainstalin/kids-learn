import { useMemo, useState } from "react";
import { presetsForType } from "./templatePresets";

type AnyRecord = Record<string, unknown>;

type AudioStatus = "idle" | "generating" | "done" | "error";

interface TemplateFormProps {
  apiBase: string;
  activityType: string;
  content: AnyRecord;
  onChange: (next: AnyRecord) => void;
}

function textToAudioId(text: string): string {
  if (/^[A-Z]$/.test(text)) return `letter-${text.toLowerCase()}`;
  return text
    .replace(/['"!?,.\u{1F300}-\u{1F9FF}]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

function updateAt<T>(items: T[], index: number, next: T) {
  return items.map((item, i) => (i === index ? next : item));
}

function removeAt<T>(items: T[], index: number) {
  return items.filter((_, i) => i !== index);
}

export function TemplateForm({ apiBase, activityType, content, onChange }: TemplateFormProps) {
  const [audioStatus, setAudioStatus] = useState<Record<string, AudioStatus>>({});

  const setField = (key: string, value: unknown) => {
    onChange({ ...content, [key]: value });
  };

  const addListItem = (key: "sequenceItems" | "choices" | "items") => {
    const current = (Array.isArray(content[key]) ? content[key] : []) as AnyRecord[];
    const nextIndex = current.length + 1;
    const next = [...current, { id: `${key}-${nextIndex}`, label: `${nextIndex}` }];
    setField(key, next);
  };

  const allLabels = useMemo(() => {
    const labels: string[] = [];
    const maybePush = (value: unknown) => {
      if (typeof value === "string" && value.trim()) labels.push(value.trim());
    };
    maybePush(content.prompt);
    maybePush(content.instruction);
    maybePush(content.answer);
    maybePush(content.sequenceLabel);
    (["choices", "items", "sequenceItems"] as const).forEach((key) => {
      const list = content[key];
      if (Array.isArray(list)) {
        list.forEach((item) => {
          if (item && typeof item === "object" && "label" in item) {
            maybePush((item as { label?: unknown }).label);
          }
        });
      }
    });
    return Array.from(new Set(labels));
  }, [content]);

  const generateAudio = async (text: string) => {
    const key = text.trim();
    if (!key) return;
    setAudioStatus((prev) => ({ ...prev, [key]: "generating" }));
    try {
      const response = await fetch(`${apiBase}/admin/audio/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: key })
      });
      if (!response.ok) throw new Error(await response.text());
      setAudioStatus((prev) => ({ ...prev, [key]: "done" }));
    } catch {
      setAudioStatus((prev) => ({ ...prev, [key]: "error" }));
    }
  };

  const playAudio = (text: string) => {
    const id = textToAudioId(text);
    void new Audio(`${apiBase}/audio/${id}.mp3`).play();
  };

  const renderAudioControls = (text: string) => {
    const key = text.trim();
    const status = audioStatus[key] ?? "idle";
    return (
      <div className="ad-audio-row">
        <button className="ad-btn ad-btn-ghost ad-btn-sm" type="button" onClick={() => generateAudio(key)} disabled={!key || status === "generating"}>
          {status === "generating" ? "⏳ Generating…" : "🎙️ Generate Audio"}
        </button>
        <button className="ad-btn ad-btn-ghost ad-btn-sm" type="button" onClick={() => playAudio(key)} disabled={!key}>▶️ Play</button>
        {status !== "idle" && <span className={`ad-audio-status ${status}`}>{status}</span>}
      </div>
    );
  };

  const isSequence =
    activityType === "see-hear-sequence" ||
    activityType === "count-see-hear" ||
    activityType === "letter-object";
  const isTap = activityType === "tap-play-number" || activityType === "shape-hunt" || activityType === "color-tap";
  const isSong = activityType === "song-loop" || activityType === "song-player";
  const isMatchQuantity = activityType === "match-quantity";
  const presets = presetsForType(activityType);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="ad-form-row">
        <label className="ad-form-label">Template Presets</label>
        <select
          className="ad-input"
          defaultValue=""
          onChange={(event) => {
            const selected = presets.find((preset) => preset.label === event.target.value);
            if (selected) {
              onChange(selected.content);
            }
            event.currentTarget.value = "";
          }}
        >
          <option value="">Select template...</option>
          {presets.map((preset) => (
            <option key={preset.label} value={preset.label}>
              {preset.label}
            </option>
          ))}
        </select>
      </div>

      <button className="ad-btn ad-btn-primary ad-btn-sm" type="button" onClick={async () => {
        for (const label of allLabels) {
          await generateAudio(label);
        }
      }}>
        🎙️ Generate All Audio
      </button>

      <div className="ad-form-row">
        <label className="ad-form-label">Prompt</label>
        <input
          className="ad-input"
          value={String(content.prompt ?? "")}
          onChange={(e) => setField("prompt", e.target.value)}
        />
        {renderAudioControls(String(content.prompt ?? ""))}
      </div>

      <div className="ad-form-row">
        <label className="ad-form-label">Instruction</label>
        <input
          className="ad-input"
          value={String(content.instruction ?? "")}
          onChange={(e) => setField("instruction", e.target.value)}
        />
        {renderAudioControls(String(content.instruction ?? ""))}
      </div>

      {isSequence && (
        <>
          <div className="ad-form-row">
            <label className="ad-form-label">Repeat Count</label>
            <input
              className="ad-input"
              type="number"
              min={1}
              value={Number(content.repeatCount ?? 1)}
              onChange={(e) => setField("repeatCount", Number(e.target.value))}
            />
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label className="ad-form-label">Sequence Items</label>
              <button className="ad-btn ad-btn-primary ad-btn-sm" type="button" onClick={() => addListItem("sequenceItems")}>
                + Add Item
              </button>
            </div>
            {(Array.isArray(content.sequenceItems) ? content.sequenceItems : []).map((item, index) => {
              const entry = (item ?? {}) as AnyRecord;
              const label = String(entry.label ?? "");
              return (
                <div key={index} style={{ border: "1px solid var(--ad-border)", borderRadius: 8, padding: 10, display: "grid", gap: 6 }}>
                  <input
                    className="ad-input"
                    value={label}
                    onChange={(e) => {
                      const current = (Array.isArray(content.sequenceItems) ? content.sequenceItems : []) as AnyRecord[];
                      setField("sequenceItems", updateAt(current, index, { ...entry, label: e.target.value }));
                    }}
                    placeholder="Label"
                  />
                  <button
                    className="ad-btn ad-btn-danger ad-btn-sm"
                    type="button"
                    onClick={() => {
                      const current = (Array.isArray(content.sequenceItems) ? content.sequenceItems : []) as AnyRecord[];
                      setField("sequenceItems", removeAt(current, index));
                    }}
                  >
                    Remove
                  </button>
                  {renderAudioControls(label)}
                </div>
              );
            })}
          </div>
        </>
      )}

      {isTap && (
        <div style={{ display: "grid", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label className="ad-form-label">Choices</label>
            <button className="ad-btn ad-btn-primary ad-btn-sm" type="button" onClick={() => addListItem("choices")}>
              + Add Choice
            </button>
          </div>
          {(Array.isArray(content.choices) ? content.choices : []).map((item, index) => {
            const entry = (item ?? {}) as AnyRecord;
            const label = String(entry.label ?? "");
            return (
              <div key={index} style={{ border: "1px solid var(--ad-border)", borderRadius: 8, padding: 10, display: "grid", gap: 6 }}>
                <input
                  className="ad-input"
                  value={label}
                  onChange={(e) => {
                    const current = (Array.isArray(content.choices) ? content.choices : []) as AnyRecord[];
                    setField("choices", updateAt(current, index, { ...entry, label: e.target.value }));
                  }}
                  placeholder="Choice label"
                />
                <button
                  className="ad-btn ad-btn-danger ad-btn-sm"
                  type="button"
                  onClick={() => {
                    const current = (Array.isArray(content.choices) ? content.choices : []) as AnyRecord[];
                    setField("choices", removeAt(current, index));
                  }}
                >
                  Remove
                </button>
                {renderAudioControls(label)}
              </div>
            );
          })}
        </div>
      )}

      {isSong && (
        <div className="ad-form-row">
          <label className="ad-form-label">Answer / Song Label</label>
          <input
            className="ad-input"
            value={String(content.answer ?? "")}
            onChange={(e) => setField("answer", e.target.value)}
          />
          {renderAudioControls(String(content.answer ?? ""))}
        </div>
      )}

      {isMatchQuantity && (
        <div style={{ display: "grid", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label className="ad-form-label">Items</label>
            <button className="ad-btn ad-btn-primary ad-btn-sm" type="button" onClick={() => addListItem("items")}>
              + Add Item
            </button>
          </div>
          {(Array.isArray(content.items) ? content.items : []).map((item, index) => {
            const entry = (item ?? {}) as AnyRecord;
            const label = String(entry.label ?? "");
            return (
              <div key={index} style={{ border: "1px solid var(--ad-border)", borderRadius: 8, padding: 10, display: "grid", gap: 6 }}>
                <input
                  className="ad-input"
                  value={label}
                  onChange={(e) => {
                    const current = (Array.isArray(content.items) ? content.items : []) as AnyRecord[];
                    setField("items", updateAt(current, index, { ...entry, label: e.target.value }));
                  }}
                  placeholder="Item label"
                />
                <button
                  className="ad-btn ad-btn-danger ad-btn-sm"
                  type="button"
                  onClick={() => {
                    const current = (Array.isArray(content.items) ? content.items : []) as AnyRecord[];
                    setField("items", removeAt(current, index));
                  }}
                >
                  Remove
                </button>
                {renderAudioControls(label)}
              </div>
            );
          })}
        </div>
      )}

      {!isSequence && !isTap && !isSong && !isMatchQuantity && (
        <>
          <div className="ad-form-row">
            <label className="ad-form-label">Answer</label>
            <input
              className="ad-input"
              value={String(content.answer ?? "")}
              onChange={(e) => setField("answer", e.target.value)}
            />
            {renderAudioControls(String(content.answer ?? ""))}
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label className="ad-form-label">Choices</label>
              <button className="ad-btn ad-btn-primary ad-btn-sm" type="button" onClick={() => addListItem("choices")}>
                + Add Choice
              </button>
            </div>
            {(Array.isArray(content.choices) ? content.choices : []).map((item, index) => {
              const entry = (item ?? {}) as AnyRecord;
              const label = String(entry.label ?? "");
              return (
                <div key={index} style={{ border: "1px solid var(--ad-border)", borderRadius: 8, padding: 10, display: "grid", gap: 6 }}>
                  <input
                    className="ad-input"
                    value={label}
                    onChange={(e) => {
                      const current = (Array.isArray(content.choices) ? content.choices : []) as AnyRecord[];
                      setField("choices", updateAt(current, index, { ...entry, label: e.target.value }));
                    }}
                    placeholder="Choice label"
                  />
                  <button
                    className="ad-btn ad-btn-danger ad-btn-sm"
                    type="button"
                    onClick={() => {
                      const current = (Array.isArray(content.choices) ? content.choices : []) as AnyRecord[];
                      setField("choices", removeAt(current, index));
                    }}
                  >
                    Remove
                  </button>
                  {renderAudioControls(label)}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

import type { AdminAgeTier, AdminModule } from "../adminTypes";

interface ModuleListProps {
  modules: AdminModule[];
  ageTiers: AdminAgeTier[];
  selectedModuleId: string | null;
  onSelectModule: (moduleId: string) => void;
  onAddModule: () => void;
  onMoveModule: (module: AdminModule, direction: "up" | "down") => void;
}

function ageLabels(module: AdminModule, ageTiers: AdminAgeTier[]) {
  const ids = module.ageTierIdsJson ? (JSON.parse(module.ageTierIdsJson) as string[]) : [];
  return ageTiers.filter((ageTier) => ids.includes(ageTier.id)).map((ageTier) => ageTier.rangeLabel);
}

export function ModuleList(props: ModuleListProps) {
  const { modules, ageTiers, selectedModuleId, onSelectModule, onAddModule, onMoveModule } = props;

  return (
    <section className="kl-admin-card kl-admin-panel" style={{ display: "grid", gap: 12, alignContent: "start" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0 }}>Modules</h2>
        <button type="button" className="kl-admin-btn primary" onClick={onAddModule}>
          + Add Module
        </button>
      </div>
      {modules.map((module, index) => {
        const active = module.id === selectedModuleId;
        const badges = ageLabels(module, ageTiers);
        return (
          <article
            key={module.id}
            className={`kl-admin-module-item ${active ? "active" : ""}`}
            style={active ? { borderColor: module.color } : undefined}
          >
            <button
              type="button"
              onClick={() => onSelectModule(module.id)}
              style={{ all: "unset", cursor: "pointer", display: "block", width: "100%" }}
            >
              <strong>{module.title}</strong>
              <div style={{ marginTop: 6, fontSize: 12, color: "var(--ink-600)" }}>
                Order: {module.order}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                {badges.length === 0 ? <span style={{ fontSize: 12 }}>No age group</span> : badges.map((badge) => (
                  <span key={badge} className="kl-admin-chip">
                    {badge}
                  </span>
                ))}
              </div>
            </button>
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button className="kl-admin-btn ghost" type="button" onClick={() => onMoveModule(module, "up")} disabled={index === 0}>↑</button>
              <button className="kl-admin-btn ghost" type="button" onClick={() => onMoveModule(module, "down")} disabled={index === modules.length - 1}>↓</button>
            </div>
          </article>
        );
      })}
    </section>
  );
}

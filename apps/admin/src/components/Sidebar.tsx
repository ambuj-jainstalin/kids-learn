import type { AdminCategory } from "../adminTypes";

interface SidebarProps {
  categories: AdminCategory[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string) => void;
  onPublish: () => void;
  message: string;
}

export function Sidebar(props: SidebarProps) {
  const { categories, selectedCategoryId, onSelectCategory, onPublish, message } = props;

  return (
    <aside className="kl-admin-card kl-admin-panel" style={{ display: "grid", gap: 14, alignContent: "start" }}>
      <div>
        <div className="kl-eyebrow">Kidz Learn</div>
        <h1 className="kl-admin-title">Course Builder</h1>
        <p className="kl-admin-status">{message}</p>
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        {categories.map((category) => {
          const active = category.id === selectedCategoryId;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(category.id)}
              className={`kl-admin-category-btn ${active ? "active" : ""}`}
              style={active ? { background: category.color } : undefined}
            >
              {category.title}
            </button>
          );
        })}
      </div>

      <button type="button" className="kl-admin-btn primary" onClick={onPublish}>
        Publish
      </button>
    </aside>
  );
}

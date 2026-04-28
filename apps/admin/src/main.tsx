import React, { useEffect, useMemo, useState } from "react";
import ReactDOM from "react-dom/client";
import "./admin.css";
import "@kidz-learn/ui/styles.css";
import type { AdminAgeTier, AdminCourse, DashboardStats } from "./adminTypes";
import { ToastProvider, useToast } from "./components/Toast";
import { Overview } from "./components/Overview";
import { CourseBuilder } from "./components/CourseBuilder";
import { AgeTiersPage } from "./components/AgeTiersPage";
import { AssetsPage } from "./components/AssetsPage";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:4000").replace(/\/$/, "");

type Page = "overview" | "builder" | "age-tiers" | "assets";

const NAV_ITEMS: { id: Page; icon: string; label: string; section?: string }[] = [
  { id: "overview", icon: "📊", label: "Overview" },
  { id: "builder", icon: "🏗️", label: "Course Builder", section: "CONTENT" },
  { id: "age-tiers", icon: "👶", label: "Age Tiers" },
  { id: "assets", icon: "🖼️", label: "Assets" },
];

function AdminApp() {
  const { toast } = useToast();
  const [page, setPage] = useState<Page>("overview");
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [ageTiers, setAgeTiers] = useState<AdminAgeTier[]>([]);
  const [lastPublished, setLastPublished] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [apiStatus, setApiStatus] = useState<"checking" | "ok" | "error">("checking");

  const load = async () => {
    try {
      const [coursesRes, ageRes] = await Promise.all([
        fetch(`${API_BASE}/admin/courses`),
        fetch(`${API_BASE}/admin/age-tiers`),
      ]);
      if (!coursesRes.ok || !ageRes.ok) throw new Error("API error");
      const data = await coursesRes.json() as AdminCourse[];
      const tiers = await ageRes.json() as AdminAgeTier[];
      setCourses(data);
      setAgeTiers(tiers);
      setApiStatus("ok");
    } catch {
      setApiStatus("error");
      toast("Could not connect to API — is the server running?", "error");
    }
  };

  const publish = async () => {
    setPublishing(true);
    try {
      const res = await fetch(`${API_BASE}/admin/publish`, { method: "POST" });
      if (!res.ok) throw new Error("Publish failed");
      const snap = await res.json() as { version: number; publishedAt?: string };
      setLastPublished(snap.publishedAt ?? new Date().toISOString());
      toast(`✅ Catalog v${snap.version} published!`, "success");
    } catch {
      toast("Publish failed", "error");
    } finally {
      setPublishing(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const stats: DashboardStats = useMemo(() => ({
    courses: courses.length,
    categories: courses.reduce((s, c) => s + c.categories.length, 0),
    modules: courses.reduce((s, c) => c.categories.reduce((cs, cat) => cs + cat.modules.length, s), 0),
    activities: courses.reduce((s, c) => c.categories.reduce((cs, cat) => cat.modules.reduce((ms, mod) => ms + mod.activities.length, cs), s), 0),
    assets: 0,
    ageTiers: ageTiers.length,
  }), [courses, ageTiers]);

  const pageTitles: Record<Page, string> = {
    overview: "Dashboard Overview",
    builder: "Course Builder",
    "age-tiers": "Age Tiers",
    assets: "Media Assets",
  };

  let usedSection = false;

  return (
    <div className="ad-root">
      {/* Sidebar */}
      <aside className="ad-sidebar">
        <div className="ad-logo">
          <div className="ad-logo-icon">🎓</div>
          <div>
            <div className="ad-logo-name">Kidz Learn</div>
            <div className="ad-logo-sub">Admin Dashboard</div>
          </div>
        </div>

        <nav className="ad-nav">
          {NAV_ITEMS.map((item) => {
            const showSection = !!item.section && !usedSection;
            if (item.section) usedSection = true;
            return (
              <React.Fragment key={item.id}>
                {showSection && <div className="ad-nav-section">{item.section}</div>}
                <button
                  className={`ad-nav-item ${page === item.id ? "active" : ""}`}
                  onClick={() => setPage(item.id)}
                >
                  <span className="ad-nav-icon">{item.icon}</span>
                  {item.label}
                  {item.id === "builder" && stats.modules > 0 && (
                    <span className="ad-nav-badge">{stats.modules}</span>
                  )}
                </button>
              </React.Fragment>
            );
          })}
        </nav>

        <div className="ad-sidebar-footer">
          <div
            className="ad-status-dot"
            style={{ background: apiStatus === "ok" ? "var(--ad-green)" : apiStatus === "error" ? "var(--ad-red)" : "var(--ad-amber)" }}
          />
          <div className="ad-status-text">
            {apiStatus === "ok" ? "API connected" : apiStatus === "error" ? "API offline" : "Connecting…"}
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="ad-main">
        {/* Topbar */}
        <header className="ad-topbar">
          <div className="ad-page-title">{pageTitles[page]}</div>
          <div className="ad-topbar-right">
            <button className="ad-btn ad-btn-ghost ad-btn-sm" onClick={load}>
              🔄 Refresh
            </button>
            <button className="ad-btn ad-btn-success" onClick={publish} disabled={publishing}>
              {publishing ? <span className="ad-spinner" /> : "⬆️"}
              {publishing ? "Publishing…" : "Publish"}
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="ad-content">
          {page === "overview" && (
            <Overview
              stats={stats}
              courses={courses}
              apiBase={API_BASE}
              onPublish={publish}
              lastPublished={lastPublished}
              publishing={publishing}
            />
          )}
          {page === "builder" && (
            <CourseBuilder
              apiBase={API_BASE}
              courses={courses}
              ageTiers={ageTiers}
              onReload={load}
            />
          )}
          {page === "age-tiers" && (
            <AgeTiersPage
              apiBase={API_BASE}
              ageTiers={ageTiers}
              onReload={load}
            />
          )}
          {page === "assets" && (
            <AssetsPage apiBase={API_BASE} />
          )}
        </main>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ToastProvider>
      <AdminApp />
    </ToastProvider>
  </React.StrictMode>
);

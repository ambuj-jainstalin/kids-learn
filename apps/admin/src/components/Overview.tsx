import type { DashboardStats, AdminCourse } from "../adminTypes";

interface OverviewProps {
    stats: DashboardStats;
    courses: AdminCourse[];
    apiBase: string;
    onPublish: () => Promise<void>;
    lastPublished: string | null;
    publishing: boolean;
}

const STAT_ITEMS = [
    { key: "courses" as const, label: "Courses", icon: "📚", color: "rgba(124,106,247,0.2)", fg: "#a78bfa" },
    { key: "categories" as const, label: "Categories", icon: "🗂️", color: "rgba(251,191,36,0.2)", fg: "#fbbf24" },
    { key: "modules" as const, label: "Modules", icon: "📦", color: "rgba(45,212,191,0.2)", fg: "#2dd4bf" },
    { key: "activities" as const, label: "Activities", icon: "🎯", color: "rgba(244,114,182,0.2)", fg: "#f472b6" },
    { key: "assets" as const, label: "Assets", icon: "🖼️", color: "rgba(251,146,60,0.2)", fg: "#fb923c" },
    { key: "ageTiers" as const, label: "Age Tiers", icon: "👶", color: "rgba(74,222,128,0.2)", fg: "#4ade80" },
];

function ActivityBar({ value, max }: { value: number; max: number }) {
    const pct = max === 0 ? 0 : Math.round((value / max) * 100);
    return (
        <div className="ad-progress" style={{ marginTop: 6 }}>
            <div className="ad-progress-bar" style={{ width: `${pct}%` }} />
        </div>
    );
}

export function Overview({ stats, courses, onPublish, lastPublished, publishing }: OverviewProps) {
    const maxModules = Math.max(...courses.map((c) => c.categories.reduce((s, cat) => s + cat.modules.length, 0)), 1);

    return (
        <div className="ad-animate-in">
            {/* Publish banner */}
            <div className="ad-publish-banner">
                <div className="ad-publish-banner-text">
                    <div className="ad-publish-banner-title">🚀 Publish Catalog</div>
                    <div className="ad-publish-banner-sub">
                        {lastPublished ? `Last published: ${new Date(lastPublished).toLocaleString()}` : "No published version yet"}
                    </div>
                </div>
                <button className="ad-btn ad-btn-success" onClick={onPublish} disabled={publishing}>
                    {publishing ? <span className="ad-spinner" /> : "⬆️"}
                    {publishing ? "Publishing..." : "Publish Now"}
                </button>
            </div>

            {/* Stat cards */}
            <div className="ad-stats-grid">
                {STAT_ITEMS.map((item) => (
                    <div key={item.key} className="ad-stat-card">
                        <div className="ad-stat-icon" style={{ background: item.color }}>
                            <span style={{ fontSize: 20 }}>{item.icon}</span>
                        </div>
                        <div className="ad-stat-body">
                            <div className="ad-stat-value" style={{ color: item.fg }}>{stats[item.key]}</div>
                            <div className="ad-stat-label">{item.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Courses breakdown */}
            <div className="ad-overview-grid">
                <div className="ad-section">
                    <div className="ad-section-header">
                        <div className="ad-section-title">📚 Course Breakdown</div>
                        <span className="ad-badge ad-badge-purple">{courses.length} course{courses.length !== 1 ? "s" : ""}</span>
                    </div>
                    <div className="ad-section-body">
                        {courses.length === 0 ? (
                            <div className="ad-empty">
                                <div className="ad-empty-icon">📭</div>
                                <div className="ad-empty-title">No courses yet</div>
                                <div className="ad-empty-sub">Head to Course Builder to get started</div>
                            </div>
                        ) : (
                            <div className="ad-table-wrap">
                                <table className="ad-table">
                                    <thead>
                                        <tr>
                                            <th>Course</th>
                                            <th>Status</th>
                                            <th>Version</th>
                                            <th>Categories</th>
                                            <th>Modules</th>
                                            <th>Coverage</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {courses.map((course) => {
                                            const totalModules = course.categories.reduce((s, cat) => s + cat.modules.length, 0);
                                            const totalActivities = course.categories.reduce(
                                                (s, cat) => cat.modules.reduce((ms, mod) => ms + mod.activities.length, s), 0
                                            );
                                            return (
                                                <tr key={course.id}>
                                                    <td>
                                                        <div style={{ fontWeight: 600 }}>{course.title}</div>
                                                        <div style={{ fontSize: 12, color: "var(--ad-muted)", marginTop: 2 }}>{course.description || "—"}</div>
                                                    </td>
                                                    <td>
                                                        <span className={`ad-badge ${course.status === "published" ? "ad-badge-green" : "ad-badge-amber"}`}>
                                                            {course.status}
                                                        </span>
                                                    </td>
                                                    <td style={{ color: "var(--ad-muted)" }}>v{course.version}</td>
                                                    <td>{course.categories.length}</td>
                                                    <td>{totalModules}</td>
                                                    <td style={{ minWidth: 120 }}>
                                                        <div style={{ fontSize: 12, color: "var(--ad-muted)" }}>{totalActivities} activities</div>
                                                        <ActivityBar value={totalModules} max={maxModules} />
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick info */}
                <div>
                    <div className="ad-section">
                        <div className="ad-section-header">
                            <div className="ad-section-title">📊 At a Glance</div>
                        </div>
                        <div className="ad-section-body">
                            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                                {[
                                    { label: "Avg. Modules / Category", value: stats.categories ? (stats.modules / stats.categories).toFixed(1) : "—", icon: "📦" },
                                    { label: "Avg. Activities / Module", value: stats.modules ? (stats.activities / stats.modules).toFixed(1) : "—", icon: "🎯" },
                                    { label: "Age Tiers configured", value: stats.ageTiers.toString(), icon: "👶" },
                                    { label: "Media Assets", value: stats.assets.toString(), icon: "🖼️" },
                                ].map((row) => (
                                    <div key={row.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <div style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--ad-muted)", fontSize: 13 }}>
                                            <span>{row.icon}</span>
                                            {row.label}
                                        </div>
                                        <strong style={{ color: "var(--ad-text)" }}>{row.value}</strong>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

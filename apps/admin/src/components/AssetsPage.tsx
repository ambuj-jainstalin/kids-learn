import { useEffect, useState } from "react";
import type { AdminAsset } from "../adminTypes";
import { useToast } from "./Toast";

interface AssetsPageProps {
    apiBase: string;
}

const KIND_BADGE: Record<string, string> = {
    image: "ad-badge-purple",
    audio: "ad-badge-teal",
    video: "ad-badge-pink",
    lottie: "ad-badge-amber",
};

const KIND_ICON: Record<string, string> = {
    image: "🖼️",
    audio: "🎵",
    video: "🎬",
    lottie: "✨",
};

export function AssetsPage({ apiBase }: AssetsPageProps) {
    const { toast } = useToast();
    const [assets, setAssets] = useState<AdminAsset[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterKind, setFilterKind] = useState("all");

    const load = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${apiBase}/admin/assets`);
            const data = await res.json() as AdminAsset[];
            setAssets(data);
        } catch {
            toast("Failed to load assets", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { void load(); }, []);

    const kinds = ["all", ...Array.from(new Set(assets.map((a) => a.kind)))];

    const filtered = assets.filter((a) => {
        const matchSearch = !search || a.label.toLowerCase().includes(search.toLowerCase()) || a.localPath.toLowerCase().includes(search.toLowerCase());
        const matchKind = filterKind === "all" || a.kind === filterKind;
        return matchSearch && matchKind;
    });

    return (
        <div className="ad-animate-in">
            <div className="ad-section">
                <div className="ad-section-header">
                    <div className="ad-section-title">🖼️ Media Assets</div>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <div className="ad-search-wrap">
                            <span className="ad-search-icon">🔍</span>
                            <input
                                className="ad-input"
                                placeholder="Search assets…"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                style={{ paddingLeft: 32 }}
                            />
                        </div>
                        <select
                            className="ad-select"
                            value={filterKind}
                            onChange={(e) => setFilterKind(e.target.value)}
                            style={{ width: "auto" }}
                        >
                            {kinds.map((k) => (
                                <option key={k} value={k}>{k === "all" ? "All types" : k}</option>
                            ))}
                        </select>
                        <button className="ad-btn ad-btn-ghost ad-btn-sm" onClick={load}>
                            🔄 Refresh
                        </button>
                    </div>
                </div>
                <div className="ad-section-body">
                    {loading ? (
                        <div className="ad-empty">
                            <span className="ad-spinner" style={{ width: 32, height: 32 }} />
                            <div className="ad-empty-title" style={{ marginTop: 8 }}>Loading assets…</div>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="ad-empty">
                            <div className="ad-empty-icon">📭</div>
                            <div className="ad-empty-title">No assets found</div>
                            <div className="ad-empty-sub">{search ? "Try a different search" : "Assets will appear here once uploaded"}</div>
                        </div>
                    ) : (
                        <div className="ad-table-wrap">
                            <table className="ad-table">
                                <thead>
                                    <tr>
                                        <th>Type</th>
                                        <th>Label</th>
                                        <th>Path</th>
                                        <th>Fallback</th>
                                        <th>Version</th>
                                        <th>Remote URL</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((asset) => (
                                        <tr key={asset.id}>
                                            <td>
                                                <span className={`ad-badge ${KIND_BADGE[asset.kind] ?? "ad-badge-gray"}`}>
                                                    {KIND_ICON[asset.kind] ?? "📄"} {asset.kind}
                                                </span>
                                            </td>
                                            <td>
                                                <div style={{ fontWeight: 600 }}>{asset.label}</div>
                                                <div style={{ fontSize: 11, color: "var(--ad-subtle)", marginTop: 2 }}>{asset.id}</div>
                                            </td>
                                            <td>
                                                <code style={{ fontSize: 11, color: "var(--ad-muted)", background: "rgba(255,255,255,0.05)", padding: "2px 6px", borderRadius: 4 }}>
                                                    {asset.localPath}
                                                </code>
                                            </td>
                                            <td style={{ fontSize: 22 }}>{asset.emojiFallback || "—"}</td>
                                            <td style={{ color: "var(--ad-muted)" }}>v{asset.version}</td>
                                            <td>
                                                {asset.remoteUrl ? (
                                                    <a
                                                        href={asset.remoteUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        style={{ color: "var(--ad-accent-2)", fontSize: 12, textDecoration: "none" }}
                                                    >
                                                        🔗 Link
                                                    </a>
                                                ) : (
                                                    <span style={{ color: "var(--ad-subtle)", fontSize: 12 }}>—</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
                {!loading && (
                    <div style={{ padding: "10px 20px", borderTop: "1px solid var(--ad-border)", fontSize: 12, color: "var(--ad-subtle)" }}>
                        Showing {filtered.length} of {assets.length} assets
                    </div>
                )}
            </div>
        </div>
    );
}

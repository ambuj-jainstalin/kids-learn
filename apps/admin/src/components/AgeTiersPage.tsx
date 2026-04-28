import { useEffect, useState } from "react";
import type { AdminAgeTier } from "../adminTypes";
import { useToast } from "./Toast";

interface AgeTiersPageProps {
    apiBase: string;
    ageTiers: AdminAgeTier[];
    onReload: () => Promise<void>;
}

const PRESET_COLORS = [
    "#FF6B9D", "#FF8A65", "#FFD93D", "#4ECDC4", "#5BA8F5", "#9D7DEC", "#7FD66D", "#FFA94D"
];

export function AgeTiersPage({ ageTiers }: AgeTiersPageProps) {
    const { toast } = useToast();

    useEffect(() => {
        if (ageTiers.length > 0) toast(`Loaded ${ageTiers.length} age tiers`, "info");
    }, []);

    return (
        <div className="ad-animate-in">
            <div className="ad-section">
                <div className="ad-section-header">
                    <div className="ad-section-title">👶 Age Tiers</div>
                    <span className="ad-badge ad-badge-teal">{ageTiers.length} tiers</span>
                </div>
                <div className="ad-section-body">
                    {ageTiers.length === 0 ? (
                        <div className="ad-empty">
                            <div className="ad-empty-icon">👶</div>
                            <div className="ad-empty-title">No age tiers found</div>
                            <div className="ad-empty-sub">Seed the database to add age tiers</div>
                        </div>
                    ) : (
                        <div className="ad-table-wrap">
                            <table className="ad-table">
                                <thead>
                                    <tr>
                                        <th>Color</th>
                                        <th>Label</th>
                                        <th>Age Range</th>
                                        <th>Months</th>
                                        <th>Description</th>
                                        <th>Parent Mode</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ageTiers.map((tier) => (
                                        <tr key={tier.id}>
                                            <td>
                                                <div
                                                    style={{
                                                        width: 28,
                                                        height: 28,
                                                        borderRadius: 8,
                                                        background: tier.color || PRESET_COLORS[0],
                                                        border: "2px solid rgba(255,255,255,0.1)",
                                                    }}
                                                />
                                            </td>
                                            <td>
                                                <div style={{ fontWeight: 600 }}>{tier.label}</div>
                                                <div style={{ fontSize: 11, color: "var(--ad-muted)", marginTop: 2 }}>{tier.id}</div>
                                            </td>
                                            <td>
                                                <span className="ad-badge ad-badge-teal">{tier.rangeLabel}</span>
                                            </td>
                                            <td style={{ color: "var(--ad-muted)", fontSize: 12 }}>
                                                {tier.minAgeMonths != null && tier.maxAgeMonths != null
                                                    ? `${tier.minAgeMonths}–${tier.maxAgeMonths} mo`
                                                    : "—"}
                                            </td>
                                            <td style={{ color: "var(--ad-muted)", fontSize: 13, maxWidth: 240 }}>
                                                {tier.description || "—"}
                                            </td>
                                            <td>
                                                {tier.parentMode ? (
                                                    <span className="ad-badge ad-badge-purple">Parent</span>
                                                ) : (
                                                    <span className="ad-badge ad-badge-gray">Child</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Age tier color legend */}
            <div className="ad-section">
                <div className="ad-section-header">
                    <div className="ad-section-title">🎨 Color Legend</div>
                </div>
                <div className="ad-section-body">
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                        {ageTiers.map((tier) => (
                            <div
                                key={tier.id}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 10,
                                    padding: "8px 14px",
                                    borderRadius: 10,
                                    background: "rgba(255,255,255,0.04)",
                                    border: "1px solid var(--ad-border)",
                                }}
                            >
                                <div
                                    style={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: 10,
                                        background: tier.color || "#9D7DEC",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: 20,
                                        boxShadow: `0 0 12px ${tier.color}55`,
                                    }}
                                >
                                    {tier.icon || "👶"}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: 13 }}>{tier.label}</div>
                                    <div style={{ fontSize: 11, color: "var(--ad-muted)" }}>{tier.rangeLabel}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

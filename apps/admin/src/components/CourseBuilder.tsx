import { useEffect, useMemo, useState } from "react";
import type { AdminAgeTier, AdminCategory, AdminCourse, AdminModule } from "../adminTypes";
import { ModuleEditor } from "./ModuleEditor";
import { useToast } from "./Toast";

interface CourseBuilderProps {
    apiBase: string;
    courses: AdminCourse[];
    ageTiers: AdminAgeTier[];
    onReload: () => Promise<void>;
}

function ageLabels(module: AdminModule, ageTiers: AdminAgeTier[]) {
    const ids = module.ageTierIdsJson ? (JSON.parse(module.ageTierIdsJson) as string[]) : [];
    return ageTiers.filter((t) => ids.includes(t.id)).map((t) => t.rangeLabel);
}

export function CourseBuilder({ apiBase, courses, ageTiers, onReload }: CourseBuilderProps) {
    const { toast } = useToast();
    const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
    const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);

    const selectedCourse = courses.find((course) => course.id === selectedCourseId) ?? courses[0] ?? null;
    const categories = useMemo<AdminCategory[]>(() => selectedCourse?.categories ?? [], [selectedCourse]);

    useEffect(() => {
        if (!selectedCourseId && courses[0]) {
            setSelectedCourseId(courses[0].id);
        }
        const firstCat = categories[0];
        if (firstCat && !selectedCategoryId) {
            setSelectedCategoryId(firstCat.id);
            setSelectedModuleId(firstCat.modules[0]?.id ?? null);
        }
    }, [categories, courses, selectedCourseId]);

    const selectedCategory = categories.find((c) => c.id === selectedCategoryId) ?? null;
    const modules = useMemo(() => [...(selectedCategory?.modules ?? [])].sort((a, b) => a.order - b.order), [selectedCategory]);
    const selectedModule = modules.find((m) => m.id === selectedModuleId) ?? null;

    const moveModule = async (module: AdminModule, direction: "up" | "down") => {
        const index = modules.findIndex((m) => m.id === module.id);
        const target = direction === "up" ? modules[index - 1] : modules[index + 1];
        if (!target) return;
        await Promise.all([
            fetch(`${apiBase}/admin/modules/${module.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ order: target.order }),
            }),
            fetch(`${apiBase}/admin/modules/${target.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ order: module.order }),
            }),
        ]);
        toast("Modules reordered", "success");
        await onReload();
    };

    const addModule = async () => {
        if (!selectedCategory) return;
        const maxOrder = selectedCategory.modules.reduce((acc, m) => Math.max(acc, m.order), 0);
        await fetch(`${apiBase}/admin/modules`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                categoryId: selectedCategory.id,
                title: "New Module",
                description: "",
                color: selectedCategory.color,
                order: maxOrder + 1,
                ageTierIds: [],
            }),
        });
        toast("Module added", "success");
        await onReload();
    };

    const saveModule = async (moduleId: string, payload: {
        title: string; description: string; color: string; order: number; ageTierIds: string[];
    }) => {
        await fetch(`${apiBase}/admin/modules/${moduleId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        toast("Module saved ✓", "success");
        await onReload();
    };

    const removeModule = async (moduleId: string) => {
        if (!confirm("Delete this module and all its activities?")) return;
        await fetch(`${apiBase}/admin/modules/${moduleId}`, { method: "DELETE" });
        toast("Module deleted", "info");
        setSelectedModuleId(null);
        await onReload();
    };

    const createActivity = async (moduleId: string) => {
        await fetch(`${apiBase}/admin/activities`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                moduleId, type: "see-hear-sequence", title: "New Activity",
                description: "", color: "#FF8A65", order: 1, content: { prompt: "", choices: [] },
            }),
        });
        toast("Activity added", "success");
        await onReload();
    };

    const saveActivity = async (activityId: string, payload: {
        title: string; description: string; type: string; color: string; content: Record<string, unknown>;
    }) => {
        await fetch(`${apiBase}/admin/activities/${activityId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        toast("Activity saved ✓", "success");
        await onReload();
    };

    const deleteActivity = async (activityId: string) => {
        if (!confirm("Delete this activity?")) return;
        await fetch(`${apiBase}/admin/activities/${activityId}`, { method: "DELETE" });
        toast("Activity deleted", "info");
        await onReload();
    };

    const addCourse = async () => {
        const title = prompt("Course title", "New Course");
        if (!title) return;
        await fetch(`${apiBase}/admin/courses`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, description: "", status: "draft", version: 1 }),
        });
        toast("Course added", "success");
        await onReload();
    };

    const renameCourse = async () => {
        if (!selectedCourse) return;
        const title = prompt("Rename course", selectedCourse.title);
        if (!title) return;
        await fetch(`${apiBase}/admin/courses/${selectedCourse.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title }),
        });
        toast("Course updated", "success");
        await onReload();
    };

    const removeCourse = async () => {
        if (!selectedCourse) return;
        if (!confirm(`Delete course "${selectedCourse.title}"?`)) return;
        await fetch(`${apiBase}/admin/courses/${selectedCourse.id}`, { method: "DELETE" });
        toast("Course deleted", "info");
        setSelectedCourseId(null);
        setSelectedCategoryId(null);
        setSelectedModuleId(null);
        await onReload();
    };

    const addCategory = async () => {
        if (!selectedCourse) return;
        const title = prompt("Category title", "New Category");
        if (!title) return;
        const maxOrder = selectedCourse.categories.reduce((acc, c) => Math.max(acc, c.order), 0);
        await fetch(`${apiBase}/admin/categories`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                courseId: selectedCourse.id,
                title,
                description: "",
                color: "#5BA8F5",
                order: maxOrder + 1
            }),
        });
        toast("Category added", "success");
        await onReload();
    };

    const editCategory = async () => {
        if (!selectedCategory) return;
        const title = prompt("Rename category", selectedCategory.title);
        if (!title) return;
        await fetch(`${apiBase}/admin/categories/${selectedCategory.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title }),
        });
        toast("Category updated", "success");
        await onReload();
    };

    const removeCategory = async () => {
        if (!selectedCategory) return;
        if (!confirm(`Delete category "${selectedCategory.title}"?`)) return;
        await fetch(`${apiBase}/admin/categories/${selectedCategory.id}`, { method: "DELETE" });
        toast("Category deleted", "info");
        setSelectedCategoryId(null);
        setSelectedModuleId(null);
        await onReload();
    };

    return (
        <div className="ad-animate-in">
            <div style={{ display: "grid", gap: 10, marginBottom: 12 }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                    <select
                        className="ad-select"
                        value={selectedCourse?.id ?? ""}
                        onChange={(e) => {
                            const id = e.target.value;
                            setSelectedCourseId(id);
                            const course = courses.find((item) => item.id === id);
                            setSelectedCategoryId(course?.categories[0]?.id ?? null);
                            setSelectedModuleId(course?.categories[0]?.modules[0]?.id ?? null);
                        }}
                        style={{ minWidth: 220 }}
                    >
                        {courses.map((course) => (
                            <option key={course.id} value={course.id}>{course.title}</option>
                        ))}
                    </select>
                    <button className="ad-btn ad-btn-primary ad-btn-sm" onClick={addCourse}>+ Course</button>
                    <button className="ad-btn ad-btn-ghost ad-btn-sm" onClick={renameCourse} disabled={!selectedCourse}>Rename</button>
                    <button className="ad-btn ad-btn-danger ad-btn-sm" onClick={removeCourse} disabled={!selectedCourse}>Delete</button>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button className="ad-btn ad-btn-primary ad-btn-sm" onClick={addCategory} disabled={!selectedCourse}>+ Category</button>
                    <button className="ad-btn ad-btn-ghost ad-btn-sm" onClick={editCategory} disabled={!selectedCategory}>Rename Category</button>
                    <button className="ad-btn ad-btn-danger ad-btn-sm" onClick={removeCategory} disabled={!selectedCategory}>Delete Category</button>
                </div>
            </div>
            <div className="ad-builder-grid">
                {/* Categories panel */}
                <div className="ad-builder-panel">
                    <div className="ad-builder-panel-header">
                        <span className="ad-builder-panel-title">Categories</span>
                        <span className="ad-badge ad-badge-gray">{categories.length}</span>
                    </div>
                    <div className="ad-builder-panel-body">
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                className={`ad-cat-btn ${cat.id === selectedCategoryId ? "active" : ""}`}
                                onClick={() => {
                                    setSelectedCategoryId(cat.id);
                                    setSelectedModuleId(cat.modules[0]?.id ?? null);
                                }}
                            >
                                <span
                                    className="ad-color-dot"
                                    style={{ background: cat.color, border: "none", width: 10, height: 10, borderRadius: "50%", flexShrink: 0 }}
                                />
                                <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cat.title}</span>
                                <span className="ad-badge ad-badge-gray" style={{ fontSize: 10, padding: "1px 5px" }}>{cat.modules.length}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Modules panel */}
                <div className="ad-builder-panel">
                    <div className="ad-builder-panel-header">
                        <span className="ad-builder-panel-title">Modules</span>
                        <button className="ad-btn ad-btn-primary ad-btn-sm" onClick={addModule} disabled={!selectedCategory}>
                            + Add
                        </button>
                    </div>
                    <div className="ad-builder-panel-body">
                        {modules.length === 0 ? (
                            <div className="ad-empty" style={{ padding: "24px 12px" }}>
                                <div className="ad-empty-icon" style={{ fontSize: 32 }}>📦</div>
                                <div className="ad-empty-title" style={{ fontSize: 13 }}>No modules</div>
                                <div className="ad-empty-sub">Select a category first</div>
                            </div>
                        ) : (
                            modules.map((mod, idx) => {
                                const badges = ageLabels(mod, ageTiers);
                                const active = mod.id === selectedModuleId;
                                return (
                                    <div
                                        key={mod.id}
                                        className={`ad-module-item ${active ? "active" : ""}`}
                                        onClick={() => setSelectedModuleId(mod.id)}
                                    >
                                        <div className="ad-module-item-top">
                                            <div>
                                                <div className="ad-module-name" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                                    <span
                                                        style={{ width: 8, height: 8, borderRadius: "50%", background: mod.color, display: "inline-block", flexShrink: 0 }}
                                                    />
                                                    {mod.title}
                                                </div>
                                                <div className="ad-module-meta">
                                                    Order {mod.order} · {mod.activities.length} activit{mod.activities.length !== 1 ? "ies" : "y"}
                                                </div>
                                            </div>
                                            <div className="ad-module-move-btns" onClick={(e) => e.stopPropagation()}>
                                                <button
                                                    className="ad-btn ad-btn-ghost ad-btn-sm ad-btn-icon"
                                                    onClick={() => moveModule(mod, "up")}
                                                    disabled={idx === 0}
                                                    title="Move up"
                                                >↑</button>
                                                <button
                                                    className="ad-btn ad-btn-ghost ad-btn-sm ad-btn-icon"
                                                    onClick={() => moveModule(mod, "down")}
                                                    disabled={idx === modules.length - 1}
                                                    title="Move down"
                                                >↓</button>
                                            </div>
                                        </div>
                                        {badges.length > 0 && (
                                            <div className="ad-module-chips">
                                                {badges.map((b) => (
                                                    <span key={b} className="ad-badge ad-badge-teal" style={{ fontSize: 10 }}>{b}</span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Module editor */}
                <div className="ad-builder-panel" style={{ maxHeight: "none" }}>
                    <div className="ad-builder-panel-header">
                        <span className="ad-builder-panel-title">Module Editor</span>
                        {selectedModule && (
                            <span className="ad-badge ad-badge-purple">{selectedModule.activities.length} activities</span>
                        )}
                    </div>
                    <div style={{ padding: 16, overflow: "auto", flex: 1 }}>
                        <ModuleEditor
                            apiBase={apiBase}
                            categoryId={selectedCategory?.id ?? "numbers"}
                            module={selectedModule}
                            ageTiers={ageTiers}
                            onSaveModule={saveModule}
                            onDeleteModule={removeModule}
                            onCreateActivity={createActivity}
                            onSaveActivity={saveActivity}
                            onDeleteActivity={deleteActivity}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

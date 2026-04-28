import { useEffect, useState } from "react";
import type { Activity, CatalogSnapshot, Category, Module } from "@kidz-learn/shared";
import { starterCatalog } from "@kidz-learn/shared";
import { BackButton, Bumi, Confetti, PhoneShell } from "@kidz-learn/ui";
import { loadCatalog } from "./catalogClient";
import { ActivityView } from "./components/ActivityView";
import numbersTileImage from "../../../assets/kids-lears-rough-assets/123.png";
import alphabetsTileImage from "../../../assets/kids-lears-rough-assets/abc.png";
import objectsTileImage from "../../../assets/kids-lears-rough-assets/car.png";
import colorsTileImage from "../../../assets/kids-lears-rough-assets/color.png";
import songsTileImage from "../../../assets/kids-lears-rough-assets/music.png";
import shapesTileImage from "../../../assets/kids-lears-rough-assets/sapes.png";

type Screen =
  | { name: "home" }
  | { name: "subcat"; category: Category; modules: Module[] }
  | { name: "activity"; category: Category; module: Module; activity: Activity };

export function App() {
  const [snapshot, setSnapshot] = useState<CatalogSnapshot>(starterCatalog);
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [page, setPage] = useState(0);
  const [celebrating, setCelebrating] = useState(false);
  const [selectedAgeId, setSelectedAgeId] = useState("age_2_3");
  const [ageMenuOpen, setAgeMenuOpen] = useState(false);

  useEffect(() => {
    void loadCatalog().then((result) => {
      setSnapshot(result.snapshot);
    });
  }, []);


  const fallbackCourse = starterCatalog.courses[0];
  const fallbackAge = starterCatalog.ageTiers[0];
  const course = snapshot.courses[0] ?? fallbackCourse;
  const ageTiers = snapshot.ageTiers.length > 0 ? snapshot.ageTiers : starterCatalog.ageTiers;
  const age = ageTiers.find((tier) => tier.id === selectedAgeId) ?? ageTiers[0] ?? fallbackAge;
  const perPage = 4;
  const categories = course?.categories ?? [];
  const pages = Math.max(1, Math.ceil(categories.length / perPage));
  const visibleCategories = categories.slice(page * perPage, page * perPage + perPage);
  const categoryImageById: Record<string, string> = {
    numbers: numbersTileImage,
    alphabets: alphabetsTileImage,
    shapes: shapesTileImage,
    objects: objectsTileImage,
    colors: colorsTileImage,
    songs: songsTileImage,
  };
  const renderCategoryLogo = (category: Category, maxWidth: number) => {
    const imageSrc = categoryImageById[category.id];
    if (imageSrc) {
      return (
        <img
          src={imageSrc}
          alt=""
          aria-hidden="true"
          style={{ width: "100%", maxWidth, height: "auto", display: "block" }}
        />
      );
    }

    return category.emojiFallback;
  };

  const celebrate = () => {
    setCelebrating(true);
    window.setTimeout(() => setCelebrating(false), 3200);
  };

  const isForAge = (module: Module, ageTierId: string) =>
    !module.ageTierIds || module.ageTierIds.includes(ageTierId);

  const getModulesForAge = (category: Category, ageTierId: string) =>
    category.modules
      .filter((module) => isForAge(module, ageTierId))
      .sort((left, right) => left.order - right.order);

  const openModule = (category: Category, module: Module) => {
    const [firstActivity] = module.activities;
    if (!firstActivity) {
      return;
    }
    setScreen({ name: "activity", category, module, activity: firstActivity });
  };

  const pickCategory = (category: Category) => {
    const modules = getModulesForAge(category, age?.id ?? "");
    if (modules.length === 0) {
      return;
    }
    setScreen({ name: "subcat", category, modules });
  };

  return (
    <PhoneShell>
      {/* ── Home ──────────────────────────────────────────────── */}
      {screen.name === "home" && (
        <section className="kl-screen kl-home-screen">
          <div className="kl-blob kl-blob-yellow" />
          <div className="kl-blob kl-blob-mint" />

          <div className="kl-home-header">
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="kl-eyebrow">Hello, friend!</div>
              <h1 className="kl-title">Let's learn<br />and play!</h1>
            </div>
            <div className="kl-home-header-right">
              <button
                type="button"
                aria-label={`Age group ${age.label}`}
                className="kl-age-button"
                onClick={() => setAgeMenuOpen((open) => !open)}
              >
                <span className="kl-age-button-label">Age</span>
              </button>
              <div className="kl-music-dot" aria-hidden="true">♪</div>
              <button type="button" aria-label="Grown-ups" className="kl-round-button">
                •••
              </button>
            </div>
          </div>
          {ageMenuOpen && (
            <div className="kl-age-menu" role="menu" aria-label="Select age range">
              {ageTiers.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  className={`kl-age-option ${tier.id === age.id ? "active" : ""}`}
                  style={{ borderColor: tier.color }}
                  onClick={() => {
                    setSelectedAgeId(tier.id);
                    setAgeMenuOpen(false);
                  }}
                >
                  {tier.icon} {tier.label}
                </button>
              ))}
            </div>
          )}

          <div className="kl-mascot-row">
            <Bumi size={100} mood="excited" className="kl-bumi" />
            <div className="kl-speech">
              Pick a learning<br />bubble!
            </div>
          </div>

          <div className="kl-category-grid">
            {visibleCategories.map((category, index) => (
              <button
                key={category.id}
                type="button"
                aria-label={`${category.title} ${category.description}`}
                className="kl-card kl-tile"
                onClick={() => pickCategory(category)}
                style={{ background: category.color, animationDelay: `${index * 0.06}s` }}
              >
                <div className="kl-tile-icon">{renderCategoryLogo(category, 124)}</div>
                <div className="kl-tile-title">{category.title}</div>
                <div className="kl-tile-desc">{category.description}</div>
              </button>
            ))}
            {visibleCategories.length === 0 && (
              <div className="kl-panel" style={{ gridColumn: "1 / -1", alignSelf: "center", textAlign: "center" }}>
                No categories are published yet.
              </div>
            )}
          </div>

          {pages > 1 && (
            <div className="kl-pager">
              <button type="button" onClick={() => setPage((page - 1 + pages) % pages)}>‹</button>
              <div className="kl-dots">
                {Array.from({ length: pages }).map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Page ${index + 1}`}
                    className={index === page ? "active" : ""}
                    onClick={() => setPage(index)}
                  />
                ))}
              </div>
              <button type="button" onClick={() => setPage((page + 1) % pages)}>›</button>
            </div>
          )}
        </section>
      )}

      {/* ── Subcategory ───────────────────────────────────────── */}
      {screen.name === "subcat" && (
        <section
          className="kl-screen kl-subcat-screen"
          style={{
            background: `${screen.category.color}33`,
          }}
        >
          <div className="kl-blob kl-blob-blue" />
          <div className="kl-blob kl-blob-white" />

          <div className="kl-header">
            <BackButton onClick={() => setScreen({ name: "home" })} />
            <h1 className="kl-title" style={{ fontSize: "clamp(24px, 6vw, 32px)" }}>
              {screen.category.title}
            </h1>
            <button type="button" aria-label="Module settings" className="kl-round-button">
              •••
            </button>
          </div>

          <div className="kl-category-badge" style={{ background: screen.category.color }}>
            {renderCategoryLogo(screen.category, 88)}
          </div>

          <div className="kl-subcat-label">{age.label} learning modules</div>

          <div className="kl-subcat-list">
            {screen.modules.map((module, index) => (
              <button
                key={module.id}
                type="button"
                aria-label={module.title}
                className="kl-subcat-card"
                onClick={() => openModule(screen.category, module)}
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <div className="kl-subcat-color-bar" style={{ background: module.color }} />
                <div className="kl-subcat-title" style={{ flex: 1 }}>{module.title}</div>
                <div className="kl-subcat-chevron" style={{ color: module.color }}>›</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ── Activity ──────────────────────────────────────────── */}
      {screen.name === "activity" && (
        <ActivityView
          categoryId={screen.category.id}
          activity={screen.activity}
          assets={snapshot.assets}
          onBack={() =>
            setScreen({
              name: "subcat",
              category: screen.category,
              modules: getModulesForAge(screen.category, age.id),
            })
          }
          onCelebrate={celebrate}
        />
      )}

      {/* ── Celebrate overlay ─────────────────────────────────── */}
      <Confetti run={celebrating} />
    </PhoneShell>
  );
}

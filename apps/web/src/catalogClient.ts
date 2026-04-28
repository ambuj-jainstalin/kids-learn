import { assertCatalogSnapshot, type AssetRef, type CatalogSnapshot } from "@kidz-learn/shared";
import { readLocalCatalog, saveLocalCatalog } from "./offline/catalogStore";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:4000";

export async function loadCatalog(): Promise<{ snapshot: CatalogSnapshot; source: "local" | "network" }> {
  const localSnapshot = await readLocalCatalog();

  if (!navigator.onLine) {
    return { snapshot: localSnapshot, source: "local" };
  }

  try {
    const response = await fetch(`${API_BASE}/catalog/published`);
    if (!response.ok) {
      throw new Error(`Catalog request failed: ${response.status}`);
    }

    const networkSnapshot = assertCatalogSnapshot(await response.json() as CatalogSnapshot);
    await saveLocalCatalog(networkSnapshot);
    return { snapshot: networkSnapshot, source: "network" };
  } catch (error) {
    console.warn("Using offline catalog snapshot", error);
  }

  return { snapshot: localSnapshot, source: "local" };
}

export function assetUrl(assets: AssetRef[], id?: string) {
  if (!id) {
    return undefined;
  }

  return assets.find((asset) => asset.id === id)?.localPath;
}

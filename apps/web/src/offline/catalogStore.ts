import { starterCatalog, type CatalogSnapshot } from "@kidz-learn/shared";

const DB_NAME = "kidz-learn-offline";
const DB_VERSION = 1;
const STORE_NAME = "catalog";
const SNAPSHOT_KEY = "latest";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

export async function readLocalCatalog(): Promise<CatalogSnapshot> {
  if (!("indexedDB" in window)) {
    return starterCatalog;
  }

  const db = await openDb();

  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).get(SNAPSHOT_KEY);
    request.onsuccess = () => {
      const stored = request.result as CatalogSnapshot | undefined;
      // Always use the bundled starter catalog if it is newer than what is stored
      if (!stored || stored.version < starterCatalog.version) {
        resolve(starterCatalog);
      } else {
        resolve(stored);
      }
    };
    request.onerror = () => resolve(starterCatalog);
  });
}

export async function saveLocalCatalog(snapshot: CatalogSnapshot): Promise<void> {
  if (!("indexedDB" in window)) {
    return;
  }

  const db = await openDb();

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(snapshot, SNAPSHOT_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

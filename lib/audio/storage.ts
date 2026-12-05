import type { PadTriggerMode } from "./types";

const DB_NAME = "nexus-dj-pro-soundboard";
const DB_VERSION = 1;
const STORE_NAME = "custom-pads";

export interface StoredCustomPad {
  padId: string;
  label: string;
  sublabel?: string;
  color: string;
  mode: PadTriggerMode;
  volume: number;
  fileName?: string;
  audioData?: ArrayBuffer;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "padId" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveCustomPad(record: StoredCustomPad): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Non-fatal if browser blocks storage in private mode
  }
}

export async function deleteCustomPad(padId: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(padId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

export async function loadAllCustomPads(): Promise<StoredCustomPad[]> {
  try {
    const db = await openDB();
    return await new Promise<StoredCustomPad[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as StoredCustomPad[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

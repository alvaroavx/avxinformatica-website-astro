// Keep existing keys so renaming the game preserves preferences and records.
export function readPreference(key, fallback = null) {
  try { return globalThis.localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}
export function writePreference(key, value) {
  try { globalThis.localStorage.setItem(key, value); } catch { /* Private/storage-full mode stays playable. */ }
}

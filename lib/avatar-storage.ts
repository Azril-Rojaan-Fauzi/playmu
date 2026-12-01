import { DEFAULT_AVATAR_CONFIG, type MuslimAvatarConfig } from "@/types/avatar";

const AVATAR_STORAGE_PREFIX = "playmu_avatar_config";

function getStorageKey(sessionId?: string): string {
  return sessionId ? `${AVATAR_STORAGE_PREFIX}:${sessionId}` : AVATAR_STORAGE_PREFIX;
}

export function loadAvatarConfig(sessionId?: string): MuslimAvatarConfig {
  if (typeof window === "undefined") return DEFAULT_AVATAR_CONFIG;
  try {
    const raw =
      localStorage.getItem(getStorageKey(sessionId)) ??
      localStorage.getItem(AVATAR_STORAGE_PREFIX);
    if (!raw) return DEFAULT_AVATAR_CONFIG;
    const parsed = JSON.parse(raw) as Partial<MuslimAvatarConfig>;
    return { ...DEFAULT_AVATAR_CONFIG, ...parsed };
  } catch {
    return DEFAULT_AVATAR_CONFIG;
  }
}

export function saveAvatarConfig(
  config: MuslimAvatarConfig,
  sessionId?: string
): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(config);
    localStorage.setItem(getStorageKey(sessionId), serialized);
    localStorage.setItem(AVATAR_STORAGE_PREFIX, serialized);
  } catch {
    // Abaikan jika storage penuh
  }
}

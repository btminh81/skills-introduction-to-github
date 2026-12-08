import {
  AI_CONFIG_STORAGE_KEY,
  HISTORY_STORAGE_KEY,
  MAX_HISTORY_ITEMS,
  THEME_STORAGE_KEY,
} from "@/lib/constants";
import type { AiConfig, Blueprint } from "@/types/blueprint";

const isBrowser = (): boolean => typeof window !== "undefined" && typeof localStorage !== "undefined";

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    // Dữ liệu hỏng không được làm sập ứng dụng.
    return fallback;
  }
}

function writeJson(key: string, value: unknown): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Vượt hạn mức LocalStorage hoặc bị chặn quyền: báo về cho UI xử lý.
    return false;
  }
}

/* ---------- Lịch sử bộ khung ---------- */

function isBlueprint(value: unknown): value is Blueprint {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<Blueprint>;
  return (
    typeof v.id === "string" &&
    typeof v.createdAt === "string" &&
    Array.isArray(v.documents) &&
    Array.isArray(v.phases) &&
    typeof v.input === "object" &&
    v.input !== null
  );
}

export function loadHistory(): Blueprint[] {
  const data = readJson<unknown>(HISTORY_STORAGE_KEY, []);
  return Array.isArray(data) ? data.filter(isBlueprint) : [];
}

/** Ghi thêm hoặc cập nhật một bộ khung; giữ tối đa MAX_HISTORY_ITEMS, mới nhất lên đầu. */
export function saveBlueprint(blueprint: Blueprint): Blueprint[] {
  const current = loadHistory().filter((b) => b.id !== blueprint.id);
  const next = [blueprint, ...current].slice(0, MAX_HISTORY_ITEMS);
  writeJson(HISTORY_STORAGE_KEY, next);
  return next;
}

export function deleteBlueprint(id: string): Blueprint[] {
  const next = loadHistory().filter((b) => b.id !== id);
  writeJson(HISTORY_STORAGE_KEY, next);
  return next;
}

export function clearHistory(): void {
  if (isBrowser()) window.localStorage.removeItem(HISTORY_STORAGE_KEY);
}

/* ---------- Cấu hình AI (chỉ lưu trên trình duyệt) ---------- */

export function loadAiConfig(): AiConfig | null {
  const data = readJson<Partial<AiConfig> | null>(AI_CONFIG_STORAGE_KEY, null);
  if (!data || typeof data.apiKey !== "string" || typeof data.provider !== "string") return null;
  return data as AiConfig;
}

export function saveAiConfig(config: AiConfig | null): boolean {
  if (!isBrowser()) return false;
  if (config === null) {
    window.localStorage.removeItem(AI_CONFIG_STORAGE_KEY);
    return true;
  }
  return writeJson(AI_CONFIG_STORAGE_KEY, config);
}

/* ---------- Giao diện sáng / tối ---------- */

export type ThemeChoice = "light" | "dark";

export function loadTheme(): ThemeChoice | null {
  if (!isBrowser()) return null;
  const value = window.localStorage.getItem(THEME_STORAGE_KEY);
  return value === "light" || value === "dark" ? value : null;
}

export function saveTheme(theme: ThemeChoice): void {
  if (isBrowser()) window.localStorage.setItem(THEME_STORAGE_KEY, theme);
}

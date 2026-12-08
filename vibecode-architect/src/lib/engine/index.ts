import type { AiConfig, Blueprint, BlueprintInput, GenerationMode } from "@/types/blueprint";
import { buildOfflineDocuments } from "./offline";
import { generateWithAi } from "./ai";

export function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Dự phòng cho ngữ cảnh không an toàn (HTTP thường), nơi randomUUID không khả dụng.
  return `bp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface GenerateOptions {
  mode: GenerationMode;
  aiConfig?: AiConfig;
}

/**
 * Điều phối hai chế độ sinh bộ khung.
 * - Offline: luôn chạy được, không cần khóa.
 * - AI: sinh bản Offline làm bản nháp rồi nhờ AI tùy biến; nếu lỗi thì tự động
 *   quay về Offline và ghi chú lý do vào trường notice để người dùng biết.
 */
export async function generateBlueprint(
  input: BlueprintInput,
  options: GenerateOptions,
): Promise<Blueprint> {
  const now = new Date().toISOString();
  const baseline = buildOfflineDocuments(input);
  const base = {
    id: newId(),
    createdAt: now,
    updatedAt: now,
    input,
  };

  if (options.mode === "offline" || !options.aiConfig) {
    return { ...base, mode: "offline", documents: baseline.documents, phases: baseline.phases };
  }

  try {
    const result = await generateWithAi(input, baseline, options.aiConfig);
    return { ...base, mode: "ai", documents: result.documents, phases: result.phases };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return {
      ...base,
      mode: "offline",
      documents: baseline.documents,
      phases: baseline.phases,
      notice: `Chế độ AI không hoàn tất, đã chuyển sang Offline. Lý do: ${reason}`,
    };
  }
}

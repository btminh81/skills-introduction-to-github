import JSZip from "jszip";
import { CURSOR_RULES_FILENAME, DOC_FILENAMES } from "@/lib/constants";
import type { Blueprint } from "@/types/blueprint";

/** Tạo file .zip gồm đủ 6 tài liệu (kèm .cursorrules) đặt ở thư mục gốc. */
export async function buildBlueprintZip(blueprint: Blueprint): Promise<Blob> {
  const zip = new JSZip();
  const rules = blueprint.documents.find((d) => d.id === "rules");
  for (const doc of blueprint.documents) {
    zip.file(doc.filename, doc.content);
  }
  if (rules) {
    zip.file(CURSOR_RULES_FILENAME, rules.content);
  }
  zip.file(
    "README_BO_KHUNG.md",
    `# Bộ khung Vibe Code — ${blueprint.input.projectName}\n\nGiải nén toàn bộ file vào thư mục gốc của dự án mới.\n\nThứ tự đọc: CLAUDE.md, ${DOC_FILENAMES.prd.filename}, ${DOC_FILENAMES.architecture.filename}, ${DOC_FILENAMES.data.filename}, ${DOC_FILENAMES.design.filename}, ${DOC_FILENAMES.roadmap.filename}.\n\nSinh bởi VibeCode Architect lúc ${blueprint.createdAt}.\n`,
  );
  return zip.generateAsync({ type: "blob", compression: "DEFLATE" });
}

export function safeFileBase(name: string): string {
  const normalized = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return normalized || "vibecode";
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(content: string, filename: string): void {
  downloadBlob(new Blob([content], { type: "text/markdown;charset=utf-8" }), filename);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Rơi xuống phương án dự phòng bên dưới.
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  return ok;
}

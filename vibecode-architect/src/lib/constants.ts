import type {
  AiProvider,
  ComplexityLevel,
  DesignVibe,
  DocId,
  ProductType,
} from "@/types/blueprint";

export const APP_NAME = "VibeCode Architect";
export const HISTORY_STORAGE_KEY = "vibecode-architect:history:v1";
export const AI_CONFIG_STORAGE_KEY = "vibecode-architect:ai-config:v1";
export const THEME_STORAGE_KEY = "vibecode-architect:theme:v1";
export const MAX_HISTORY_ITEMS = 30;

export const PRODUCT_TYPE_OPTIONS: Record<
  ProductType,
  { label: string; description: string }
> = {
  landing: {
    label: "Landing Page / Trang bán hàng chuyển đổi cao",
    description: "Một trang giới thiệu, thu lead hoặc bán sản phẩm.",
  },
  "internal-app": {
    label: "Web App quản lý nội bộ",
    description: "CRM, quản lý đơn hàng, kho, nhân sự.",
  },
  "tool-dashboard": {
    label: "Công cụ tính toán / Tiện ích / Dashboard dữ liệu",
    description: "Máy tính chuyên ngành, bảng điều khiển số liệu.",
  },
  "saas-mvp": {
    label: "Ứng dụng SaaS MVP",
    description: "Có đăng nhập, phân quyền và thanh toán.",
  },
};

export const COMPLEXITY_OPTIONS: Record<
  ComplexityLevel,
  { label: string; description: string; stack: string }
> = {
  1: {
    label: "Mức 1 — Nhanh (0đ duy trì)",
    description: "Chạy thuần Frontend, dữ liệu lưu LocalStorage hoặc Google Sheets.",
    stack: "Next.js (hoặc Vite + React) thuần frontend, LocalStorage / Google Sheets",
  },
  2: {
    label: "Mức 2 — Tiêu chuẩn",
    description: "Next.js + Supabase (Auth và Database, gói miễn phí ban đầu).",
    stack: "Next.js (App Router) + Supabase (Auth, PostgreSQL, Row Level Security)",
  },
  3: {
    label: "Mức 3 — Chuyên sâu",
    description: "Full-stack có API riêng, phân quyền phức tạp, tối ưu bảo mật.",
    stack: "Next.js (App Router) + API Route/Server Actions + PostgreSQL + ORM + xác thực riêng",
  },
};

export interface DesignPalette {
  label: string;
  description: string;
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  accent: string;
  headingFont: string;
  bodyFont: string;
  monoFont: string;
}

/**
 * Bảng màu gợi ý theo từng Design Vibe. Đây là giá trị khởi đầu hợp lý,
 * người dùng có thể điều chỉnh trong tài liệu 04 trước khi bắt đầu code.
 */
export const DESIGN_PALETTES: Record<DesignVibe, DesignPalette> = {
  minimalist: {
    label: "Tối giản (Minimalist)",
    description: "Nhiều khoảng trắng, đường kẻ mảnh, ít màu nhấn.",
    primary: "#111827",
    secondary: "#6B7280",
    background: "#FFFFFF",
    surface: "#F9FAFB",
    text: "#111827",
    accent: "#2563EB",
    headingFont: "Be Vietnam Pro",
    bodyFont: "Inter",
    monoFont: "JetBrains Mono",
  },
  corporate: {
    label: "Doanh nghiệp (Corporate)",
    description: "Nghiêm túc, tin cậy, bảng màu xanh đậm và trung tính.",
    primary: "#1E3A8A",
    secondary: "#0F766E",
    background: "#F8FAFC",
    surface: "#FFFFFF",
    text: "#0F172A",
    accent: "#B45309",
    headingFont: "Montserrat",
    bodyFont: "Open Sans",
    monoFont: "Roboto Mono",
  },
  "dark-tech": {
    label: "Công nghệ (Dark Tech)",
    description: "Nền tối, điểm nhấn neon, phù hợp dashboard và sản phẩm kỹ thuật.",
    primary: "#22D3EE",
    secondary: "#A78BFA",
    background: "#0B1020",
    surface: "#111827",
    text: "#E5E7EB",
    accent: "#34D399",
    headingFont: "Be Vietnam Pro",
    bodyFont: "Inter",
    monoFont: "JetBrains Mono",
  },
  "friendly-education": {
    label: "Thân thiện / Giáo dục",
    description: "Màu ấm, bo góc lớn, dễ tiếp cận cho người mới.",
    primary: "#0EA5E9",
    secondary: "#F59E0B",
    background: "#FFFBEB",
    surface: "#FFFFFF",
    text: "#1F2937",
    accent: "#10B981",
    headingFont: "Nunito",
    bodyFont: "Be Vietnam Pro",
    monoFont: "Source Code Pro",
  },
};

export const DESIGN_VIBE_OPTIONS: Record<DesignVibe, string> = Object.fromEntries(
  Object.entries(DESIGN_PALETTES).map(([key, value]) => [key, value.label]),
) as Record<DesignVibe, string>;

export const AI_PROVIDER_OPTIONS: Record<
  AiProvider,
  { label: string; defaultModel: string; models: string[]; keyHint: string }
> = {
  openai: {
    label: "OpenAI",
    defaultModel: "gpt-4o-mini",
    models: ["gpt-4o-mini", "gpt-4o"],
    keyHint: "sk-...",
  },
  anthropic: {
    label: "Anthropic (Claude)",
    defaultModel: "claude-haiku-5-5",
    models: ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5"],
    keyHint: "sk-ant-...",
  },
  gemini: {
    label: "Google Gemini",
    defaultModel: "gemini-2.0-flash",
    models: ["gemini-2.0-flash", "gemini-2.5-pro"],
    keyHint: "AIza...",
  },
};

/** Tên file chuẩn để thả thẳng vào thư mục gốc dự án. */
export const DOC_FILENAMES: Record<DocId, { filename: string; label: string }> = {
  prd: { filename: "01_PRD_PhamVi.md", label: "01 · PRD & Phạm vi" },
  architecture: { filename: "02_KienTruc_ThuMuc.md", label: "02 · Kiến trúc" },
  data: { filename: "03_DuLieu_BaoMat.md", label: "03 · Dữ liệu & Bảo mật" },
  design: { filename: "04_GiaoDien_DesignSystem.md", label: "04 · Design System" },
  rules: { filename: "CLAUDE.md", label: "CLAUDE.md / .cursorrules" },
  roadmap: { filename: "05_LoTrinh_Prompt.md", label: "05 · Lộ trình Prompt" },
};

export const CURSOR_RULES_FILENAME = ".cursorrules";

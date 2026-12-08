/**
 * Kiểu dữ liệu lõi của VibeCode Architect.
 * Mọi module (engine, UI, lưu trữ, xuất file) đều dùng chung các kiểu này.
 */

export const PRODUCT_TYPES = [
  "landing",
  "internal-app",
  "tool-dashboard",
  "saas-mvp",
] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

/** Mức 1: thuần frontend / LocalStorage. Mức 2: Next.js + Supabase. Mức 3: full-stack tùy biến. */
export type ComplexityLevel = 1 | 2 | 3;

export const DESIGN_VIBES = [
  "minimalist",
  "corporate",
  "dark-tech",
  "friendly-education",
] as const;
export type DesignVibe = (typeof DESIGN_VIBES)[number];

export const AI_PROVIDERS = ["openai", "anthropic", "gemini"] as const;
export type AiProvider = (typeof AI_PROVIDERS)[number];

export type GenerationMode = "offline" | "ai";

/** Dữ liệu người dùng nhập ở Wizard. */
export interface BlueprintInput {
  projectName: string;
  idea: string;
  productType: ProductType;
  targetAudience: string;
  complexity: ComplexityLevel;
  designVibe: DesignVibe;
}

/** Mã định danh 6 tài liệu đầu ra, theo đúng thứ tự hiển thị. */
export const DOC_IDS = [
  "prd",
  "architecture",
  "data",
  "design",
  "rules",
  "roadmap",
] as const;
export type DocId = (typeof DOC_IDS)[number];

export interface BlueprintDocument {
  id: DocId;
  /** Tên file xuất ra, ví dụ 01_PRD_PhamVi.md */
  filename: string;
  /** Nhãn hiển thị trên tab */
  label: string;
  /** Nội dung Markdown đầy đủ */
  content: string;
}

/** Một Phase trong lộ trình — giữ riêng để UI hiển thị nút Copy theo từng Phase. */
export interface RoadmapPhase {
  index: number;
  title: string;
  /** Câu lệnh copy-paste cho AI Agent */
  prompt: string;
}

export interface Blueprint {
  id: string;
  createdAt: string;
  updatedAt: string;
  mode: GenerationMode;
  input: BlueprintInput;
  documents: BlueprintDocument[];
  phases: RoadmapPhase[];
  /** Ghi chú khi chế độ AI lỗi và hệ thống phải dùng Offline thay thế */
  notice?: string;
}

/** Cấu hình AI do người dùng nhập, chỉ lưu trên trình duyệt. */
export interface AiConfig {
  provider: AiProvider;
  apiKey: string;
  model: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  hint: string;
  required: boolean;
}

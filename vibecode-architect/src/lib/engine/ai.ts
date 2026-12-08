import { AI_PROVIDER_OPTIONS, DOC_FILENAMES } from "@/lib/constants";
import type {
  AiConfig,
  AiProvider,
  BlueprintDocument,
  BlueprintInput,
  DocId,
  RoadmapPhase,
} from "@/types/blueprint";
import { DOC_IDS } from "@/types/blueprint";

export interface AiGenerationResult {
  documents: BlueprintDocument[];
  phases: RoadmapPhase[];
}

const REQUEST_TIMEOUT_MS = 120_000;
const MAX_OUTPUT_TOKENS = 16_000;

const SYSTEM_PROMPT = `Bạn là Senior Software Architect. Nhiệm vụ: tùy biến một BỘ KHUNG VIBE CODE từ ý tưởng của người dùng để AI Coding Agent (Claude Code, Cursor, Codex) viết mã nhất quán.

Quy tắc bắt buộc:
- Giữ nguyên tech stack đã chốt trong bản nháp theo mức phức tạp người dùng chọn; không đổi framework giữa chừng.
- Viết tiếng Việt rõ ràng, học thuật, định dạng Markdown chuẩn. Không dùng emoji.
- Không bịa số liệu, giá dịch vụ, chính sách hay tính năng người dùng không nêu. Nếu thiếu thông tin, ghi rõ "CẦN XÁC NHẬN" thay vì suy diễn.
- Giữ đúng tên file và cấu trúc tiêu đề của bản nháp; chỉ thay đổi nội dung cho sát ngữ cảnh.
- Phần Out-of-Scope phải đủ và cụ thể để chặn AI tự thêm tính năng.
- Lộ trình phải đúng 5 Phase theo thứ tự: khởi tạo & giao diện tĩnh; state & logic; kết nối dữ liệu/API; responsive, xử lý lỗi & bảo mật; kiểm thử & deploy.
- Mỗi "prompt" của Phase là câu lệnh copy-paste hoàn chỉnh, bắt đầu bằng việc đọc CLAUDE.md và các tài liệu 01–04.

Đầu ra: CHỈ trả về một đối tượng JSON hợp lệ, không có văn bản ngoài JSON, theo đúng khuôn:
{
  "prd": "markdown nội dung 01",
  "architecture": "markdown nội dung 02",
  "data": "markdown nội dung 03",
  "design": "markdown nội dung 04",
  "rules": "markdown nội dung CLAUDE.md",
  "phases": [ { "title": "tên phase", "prompt": "nội dung prompt" } ]
}`;

function buildUserMessage(input: BlueprintInput, draft: BlueprintDocument[], phases: RoadmapPhase[]): string {
  const draftText = draft
    .map((d) => `===== BẢN NHÁP ${d.filename} =====\n${d.content}`)
    .join("\n\n");
  const phaseText = phases.map((p) => `Phase ${p.index}: ${p.title}`).join("\n");
  return `THÔNG TIN NGƯỜI DÙNG:
- Tên dự án: ${input.projectName}
- Ý tưởng (nguyên văn): ${input.idea}
- Loại sản phẩm: ${input.productType}
- Đối tượng người dùng: ${input.targetAudience}
- Mức phức tạp: ${input.complexity} (1 = thuần frontend, 2 = Next.js + Supabase, 3 = full-stack tùy biến)
- Phong cách giao diện: ${input.designVibe}

CÁC PHASE BẮT BUỘC (đúng thứ tự):
${phaseText}

${draftText}

Hãy tùy biến các bản nháp trên cho sát ý tưởng và trả về JSON theo khuôn đã quy định.`;
}

/* ------------------------------------------------------------------ */
/* Gọi từng nhà cung cấp                                              */
/* ------------------------------------------------------------------ */

async function callWithTimeout(url: string, init: RequestInit): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const raw = await response.text();
    if (!response.ok) {
      const detail = raw.length > 400 ? `${raw.slice(0, 400)}…` : raw;
      throw new Error(`HTTP ${response.status}: ${detail || "không có chi tiết"}`);
    }
    return raw;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("Quá thời gian chờ phản hồi từ nhà cung cấp AI.");
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAI(config: AiConfig, system: string, user: string): Promise<string> {
  const raw = await callWithTimeout("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.3,
      max_tokens: MAX_OUTPUT_TOKENS,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  const data = JSON.parse(raw) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content ?? "";
}

async function callAnthropic(config: AiConfig, system: string, user: string): Promise<string> {
  const raw = await callWithTimeout("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.apiKey,
      "anthropic-version": "2023-06-01",
      // Cho phép gọi trực tiếp từ trình duyệt. Khóa chỉ nằm trên máy người dùng.
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: config.model,
      max_tokens: MAX_OUTPUT_TOKENS,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });
  const data = JSON.parse(raw) as { content?: { type: string; text?: string }[] };
  return (data.content ?? [])
    .filter((block) => block.type === "text")
    .map((block) => block.text ?? "")
    .join("");
}

async function callGemini(config: AiConfig, system: string, user: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    config.model,
  )}:generateContent`;
  const raw = await callWithTimeout(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Đặt khóa trong header, không đặt trong URL để tránh lộ qua log.
      "x-goog-api-key": config.apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        responseMimeType: "application/json",
      },
    }),
  });
  const data = JSON.parse(raw) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  return data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
}

const PROVIDER_CALLERS: Record<
  AiProvider,
  (config: AiConfig, system: string, user: string) => Promise<string>
> = {
  openai: callOpenAI,
  anthropic: callAnthropic,
  gemini: callGemini,
};

/* ------------------------------------------------------------------ */
/* Phân tích và kiểm tra kết quả                                      */
/* ------------------------------------------------------------------ */

/** Tách JSON từ phản hồi, kể cả khi mô hình bọc trong khối ```json. */
export function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1] ?? trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Phản hồi AI không chứa JSON hợp lệ.");
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

const DOC_KEY_MAP: Record<DocId, string> = {
  prd: "prd",
  architecture: "architecture",
  data: "data",
  design: "design",
  rules: "rules",
  roadmap: "roadmap",
};

export function parseAiResult(
  text: string,
  fallbackPhases: RoadmapPhase[],
): AiGenerationResult {
  const json = extractJson(text) as Record<string, unknown>;
  const documents: BlueprintDocument[] = [];

  for (const id of DOC_IDS) {
    if (id === "roadmap") continue;
    const value = json[DOC_KEY_MAP[id]];
    if (typeof value !== "string" || value.trim().length < 40) {
      throw new Error(`Thiếu hoặc rỗng nội dung tài liệu "${id}".`);
    }
    documents.push({
      id,
      filename: DOC_FILENAMES[id].filename,
      label: DOC_FILENAMES[id].label,
      content: value,
    });
  }

  const rawPhases = json.phases;
  if (!Array.isArray(rawPhases) || rawPhases.length !== 5) {
    throw new Error("Lộ trình phải gồm đúng 5 Phase.");
  }
  const phases: RoadmapPhase[] = rawPhases.map((item, i) => {
    const record = item as { title?: unknown; prompt?: unknown };
    const title = typeof record.title === "string" ? record.title : fallbackPhases[i]?.title ?? `Phase ${i + 1}`;
    const prompt = typeof record.prompt === "string" ? record.prompt : "";
    if (prompt.trim().length < 40) throw new Error(`Prompt của Phase ${i + 1} quá ngắn hoặc rỗng.`);
    return { index: i + 1, title, prompt };
  });

  // Sinh lại tài liệu 05 từ danh sách Phase để đảm bảo cấu trúc luôn đúng.
  const roadmapDoc: BlueprintDocument = {
    id: "roadmap",
    filename: DOC_FILENAMES.roadmap.filename,
    label: DOC_FILENAMES.roadmap.label,
    content: [
      "# 05 · Lộ trình thực thi & Chuỗi Prompt",
      "",
      "Đi theo đúng thứ tự. Không nhảy phase. Chỉ chuyển phase khi phase hiện tại đã pass typecheck và build.",
      "",
      ...phases.flatMap((p) => [
        `## Phase ${p.index}: ${p.title}`,
        "",
        "Copy toàn bộ khối lệnh dưới đây và dán vào AI Coding Agent:",
        "",
        "```text",
        p.prompt,
        "```",
        "",
      ]),
    ].join("\n"),
  };
  documents.push(roadmapDoc);

  // Giữ thứ tự tài liệu theo DOC_IDS.
  documents.sort((a, b) => DOC_IDS.indexOf(a.id) - DOC_IDS.indexOf(b.id));
  return { documents, phases };
}

/* ------------------------------------------------------------------ */
/* Điểm vào chính                                                     */
/* ------------------------------------------------------------------ */

export async function generateWithAi(
  input: BlueprintInput,
  baseline: AiGenerationResult,
  config: AiConfig,
): Promise<AiGenerationResult> {
  if (!config.apiKey.trim()) throw new Error("Chưa nhập API Key.");
  const caller = PROVIDER_CALLERS[config.provider];
  const providerLabel = AI_PROVIDER_OPTIONS[config.provider].label;

  const draft = baseline.documents.filter((d) => d.id !== "roadmap");
  const user = buildUserMessage(input, draft, baseline.phases);

  try {
    const text = await caller(config, SYSTEM_PROMPT, user);
    return parseAiResult(text, baseline.phases);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`[${providerLabel}] ${message}`);
  }
}

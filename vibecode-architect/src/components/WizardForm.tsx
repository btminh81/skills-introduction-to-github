"use client";

import { ArrowLeft, ArrowRight, Loader2, Settings2, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import {
  AI_PROVIDER_OPTIONS,
  COMPLEXITY_OPTIONS,
  DESIGN_PALETTES,
  PRODUCT_TYPE_OPTIONS,
} from "@/lib/constants";
import { LIMITS, validateInput, type InputErrors } from "@/lib/validation";
import type {
  AiProvider,
  BlueprintInput,
  ComplexityLevel,
  DesignVibe,
  GenerationMode,
  ProductType,
} from "@/types/blueprint";
import { DESIGN_VIBES, PRODUCT_TYPES } from "@/types/blueprint";
import { btnPrimary, btnSecondary, cx, errorClass, inputClass, labelClass } from "./ui";

const STEPS = ["Ý tưởng", "Sản phẩm", "Kỹ thuật & Giao diện", "Chế độ & Tạo"] as const;

const STEP_FIELDS: Array<Array<keyof BlueprintInput>> = [
  ["projectName", "idea"],
  ["productType", "targetAudience"],
  ["complexity", "designVibe"],
  [],
];

interface WizardFormProps {
  draft: BlueprintInput;
  onChange: (patch: Partial<BlueprintInput>) => void;
  mode: GenerationMode;
  onModeChange: (mode: GenerationMode) => void;
  aiProvider: AiProvider | null;
  busy: boolean;
  onGenerate: () => void;
  onOpenSettings: () => void;
}

export function WizardForm({
  draft,
  onChange,
  mode,
  onModeChange,
  aiProvider,
  busy,
  onGenerate,
  onOpenSettings,
}: WizardFormProps) {
  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState<Set<keyof BlueprintInput>>(new Set());
  const errors: InputErrors = useMemo(() => validateInput(draft), [draft]);

  const touch = (...fields: Array<keyof BlueprintInput>) =>
    setTouched((prev) => new Set([...prev, ...fields]));

  const shownError = (field: keyof BlueprintInput): string | undefined =>
    touched.has(field) ? errors[field] : undefined;

  const goNext = () => {
    const fields = STEP_FIELDS[step] ?? [];
    touch(...fields);
    const hasError = fields.some((f) => errors[f]);
    if (!hasError) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const submit = () => {
    const all = Object.keys(errors) as Array<keyof BlueprintInput>;
    touch(...all);
    if (all.length > 0) {
      const firstStep = STEP_FIELDS.findIndex((fields) => fields.some((f) => errors[f]));
      setStep(firstStep === -1 ? 0 : firstStep);
      return;
    }
    onGenerate();
  };

  const aiNeedsKey = mode === "ai" && !aiProvider;

  return (
    <div className="flex min-h-full flex-col gap-6">
      <ol className="flex items-center gap-2" aria-label="Các bước nhập liệu">
        {STEPS.map((label, i) => (
          <li key={label} className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className={cx(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                i <= step ? "bg-indigo-600 text-white" : "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
              )}
              aria-current={i === step ? "step" : undefined}
            >
              {i + 1}
            </span>
            <span className={cx("truncate text-xs", i === step ? "font-semibold" : "text-zinc-500")}>{label}</span>
          </li>
        ))}
      </ol>

      <div className="flex-1 space-y-6">
        {step === 0 && (
          <section className="space-y-5">
            <div>
              <label className={labelClass} htmlFor="projectName">Tên dự án</label>
              <input
                id="projectName"
                className={inputClass}
                placeholder="Ví dụ: Quản lý đơn hàng Thủy Sản An Phát"
                value={draft.projectName}
                maxLength={LIMITS.projectName.max}
                onChange={(e) => onChange({ projectName: e.target.value })}
                onBlur={() => touch("projectName")}
                aria-invalid={Boolean(shownError("projectName"))}
              />
              {shownError("projectName") && <p className={errorClass}>{shownError("projectName")}</p>}
            </div>
            <div>
              <label className={labelClass} htmlFor="idea">Mô tả ý tưởng</label>
              <textarea
                id="idea"
                rows={9}
                className={inputClass}
                placeholder="Mô tả thô của bạn bằng tiếng Việt hoặc tiếng Anh: sản phẩm làm gì, giải quyết vấn đề nào, dữ liệu gì cần lưu, ai sử dụng…"
                value={draft.idea}
                maxLength={LIMITS.idea.max}
                onChange={(e) => onChange({ idea: e.target.value })}
                onBlur={() => touch("idea")}
                aria-invalid={Boolean(shownError("idea"))}
              />
              <div className="mt-1 flex justify-between text-xs text-zinc-500">
                <span>{shownError("idea") ?? "Càng cụ thể, bộ khung càng sát ý bạn."}</span>
                <span>{draft.idea.length}/{LIMITS.idea.max}</span>
              </div>
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="space-y-5">
            <fieldset>
              <legend className={labelClass}>Loại sản phẩm</legend>
              <div className="grid gap-2">
                {PRODUCT_TYPES.map((type: ProductType) => {
                  const option = PRODUCT_TYPE_OPTIONS[type];
                  const selected = draft.productType === type;
                  return (
                    <label
                      key={type}
                      className={cx(
                        "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition",
                        selected
                          ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                          : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900",
                      )}
                    >
                      <input
                        type="radio"
                        name="productType"
                        className="mt-1 accent-indigo-600"
                        checked={selected}
                        onChange={() => onChange({ productType: type })}
                      />
                      <span>
                        <span className="block text-sm font-medium">{option.label}</span>
                        <span className="block text-xs text-zinc-500">{option.description}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div>
              <label className={labelClass} htmlFor="targetAudience">Đối tượng người dùng mục tiêu</label>
              <input
                id="targetAudience"
                className={inputClass}
                placeholder="Ví dụ: Chủ cơ sở nuôi tôm quy mô vừa, kỹ sư tự động hóa, sinh viên năm cuối"
                value={draft.targetAudience}
                maxLength={LIMITS.targetAudience.max}
                onChange={(e) => onChange({ targetAudience: e.target.value })}
                onBlur={() => touch("targetAudience")}
                aria-invalid={Boolean(shownError("targetAudience"))}
              />
              {shownError("targetAudience") && <p className={errorClass}>{shownError("targetAudience")}</p>}
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="space-y-6">
            <fieldset>
              <legend className={labelClass}>Mức độ phức tạp & Ngân sách vận hành</legend>
              <div className="grid gap-2">
                {([1, 2, 3] as ComplexityLevel[]).map((level) => {
                  const option = COMPLEXITY_OPTIONS[level];
                  const selected = draft.complexity === level;
                  return (
                    <label
                      key={level}
                      className={cx(
                        "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition",
                        selected
                          ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                          : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900",
                      )}
                    >
                      <input
                        type="radio"
                        name="complexity"
                        className="mt-1 accent-indigo-600"
                        checked={selected}
                        onChange={() => onChange({ complexity: level })}
                      />
                      <span>
                        <span className="block text-sm font-medium">{option.label}</span>
                        <span className="block text-xs text-zinc-500">{option.description}</span>
                        <span className="mt-1 block text-xs text-zinc-400">Stack: {option.stack}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className={labelClass}>Phong cách giao diện (Design Vibe)</legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {DESIGN_VIBES.map((vibe: DesignVibe) => {
                  const palette = DESIGN_PALETTES[vibe];
                  const selected = draft.designVibe === vibe;
                  return (
                    <label
                      key={vibe}
                      className={cx(
                        "flex cursor-pointer flex-col gap-2 rounded-lg border p-3 transition",
                        selected
                          ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                          : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900",
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="designVibe"
                          className="accent-indigo-600"
                          checked={selected}
                          onChange={() => onChange({ designVibe: vibe })}
                        />
                        <span className="text-sm font-medium">{palette.label}</span>
                      </span>
                      <span className="text-xs text-zinc-500">{palette.description}</span>
                      <span className="flex gap-1" aria-hidden>
                        {[palette.primary, palette.secondary, palette.background, palette.accent].map((c) => (
                          <span key={c} className="h-4 w-4 rounded-full border border-zinc-300" style={{ background: c }} />
                        ))}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-6">
            <div className="rounded-lg border border-zinc-200 bg-white p-4 text-sm dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="mb-2 font-semibold">Tóm tắt đầu vào</h3>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-zinc-600 dark:text-zinc-400">
                <dt>Dự án</dt><dd className="text-zinc-900 dark:text-zinc-100">{draft.projectName || "—"}</dd>
                <dt>Sản phẩm</dt><dd>{PRODUCT_TYPE_OPTIONS[draft.productType].label}</dd>
                <dt>Đối tượng</dt><dd>{draft.targetAudience || "—"}</dd>
                <dt>Mức</dt><dd>{COMPLEXITY_OPTIONS[draft.complexity].label}</dd>
                <dt>Giao diện</dt><dd>{DESIGN_PALETTES[draft.designVibe].label}</dd>
              </dl>
            </div>

            <fieldset>
              <legend className={labelClass}>Chế độ sinh bộ khung</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className={cx("cursor-pointer rounded-lg border p-3 text-sm", mode === "offline" ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10" : "border-zinc-200 dark:border-zinc-800")}>
                  <input type="radio" name="mode" className="mr-2 accent-indigo-600" checked={mode === "offline"} onChange={() => onModeChange("offline")} />
                  <span className="font-medium">Offline thông minh</span>
                  <span className="mt-1 block text-xs text-zinc-500">Sinh ngay từ bộ mẫu. Không cần API Key.</span>
                </label>
                <label className={cx("cursor-pointer rounded-lg border p-3 text-sm", mode === "ai" ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10" : "border-zinc-200 dark:border-zinc-800")}>
                  <input type="radio" name="mode" className="mr-2 accent-indigo-600" checked={mode === "ai"} onChange={() => onModeChange("ai")} />
                  <span className="font-medium">AI Enhanced</span>
                  <span className="mt-1 block text-xs text-zinc-500">
                    {aiProvider ? `Dùng ${AI_PROVIDER_OPTIONS[aiProvider].label} với khóa của bạn.` : "Cần API Key cá nhân lưu trên trình duyệt."}
                  </span>
                </label>
              </div>
            </fieldset>

            {aiNeedsKey && (
              <button type="button" className={btnSecondary} onClick={onOpenSettings}>
                <Settings2 size={16} aria-hidden /> Nhập API Key
              </button>
            )}
          </section>
        )}
      </div>

      <div className="sticky bottom-0 -mx-1 flex items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/95 px-1 pt-4 pb-1 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
        <button type="button" className={btnSecondary} onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0 || busy}>
          <ArrowLeft size={16} aria-hidden /> Quay lại
        </button>
        {step < STEPS.length - 1 ? (
          <button type="button" className={btnPrimary} onClick={goNext}>
            Tiếp tục <ArrowRight size={16} aria-hidden />
          </button>
        ) : (
          <button type="button" className={btnPrimary} onClick={submit} disabled={busy || aiNeedsKey}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Sparkles size={16} aria-hidden />}
            {busy ? "Đang tạo…" : "Tạo Bộ Khung Chuẩn"}
          </button>
        )}
      </div>
    </div>
  );
}

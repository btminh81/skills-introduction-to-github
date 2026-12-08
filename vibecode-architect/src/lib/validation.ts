import type { BlueprintInput } from "@/types/blueprint";
import { DESIGN_VIBES, PRODUCT_TYPES } from "@/types/blueprint";

export type InputErrors = Partial<Record<keyof BlueprintInput, string>>;

export const LIMITS = {
  projectName: { min: 2, max: 80 },
  idea: { min: 20, max: 4000 },
  targetAudience: { min: 2, max: 200 },
} as const;

/** Kiểm tra dữ liệu Wizard. Trả về object lỗi rỗng khi hợp lệ. */
export function validateInput(input: BlueprintInput): InputErrors {
  const errors: InputErrors = {};
  const name = input.projectName.trim();
  const idea = input.idea.trim();
  const audience = input.targetAudience.trim();

  if (name.length < LIMITS.projectName.min || name.length > LIMITS.projectName.max) {
    errors.projectName = `Tên dự án từ ${LIMITS.projectName.min} đến ${LIMITS.projectName.max} ký tự.`;
  }
  if (idea.length < LIMITS.idea.min) {
    errors.idea = `Mô tả ý tưởng cần tối thiểu ${LIMITS.idea.min} ký tự để AI hiểu đủ bối cảnh.`;
  } else if (idea.length > LIMITS.idea.max) {
    errors.idea = `Mô tả ý tưởng tối đa ${LIMITS.idea.max} ký tự.`;
  }
  if (audience.length < LIMITS.targetAudience.min || audience.length > LIMITS.targetAudience.max) {
    errors.targetAudience = `Đối tượng từ ${LIMITS.targetAudience.min} đến ${LIMITS.targetAudience.max} ký tự.`;
  }
  if (!(PRODUCT_TYPES as readonly string[]).includes(input.productType)) {
    errors.productType = "Loại sản phẩm không hợp lệ.";
  }
  if (![1, 2, 3].includes(input.complexity)) {
    errors.complexity = "Mức phức tạp không hợp lệ.";
  }
  if (!(DESIGN_VIBES as readonly string[]).includes(input.designVibe)) {
    errors.designVibe = "Phong cách giao diện không hợp lệ.";
  }
  return errors;
}

/** Làm sạch chuỗi đầu vào trước khi đưa vào bộ sinh. */
export function normalizeInput(input: BlueprintInput): BlueprintInput {
  return {
    ...input,
    projectName: input.projectName.trim(),
    idea: input.idea.trim(),
    targetAudience: input.targetAudience.trim(),
  };
}

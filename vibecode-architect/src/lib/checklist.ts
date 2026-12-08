import type { BlueprintInput, ChecklistItem } from "@/types/blueprint";

/**
 * Readiness Checklist: liệt kê những gì người dùng cần chuẩn bị
 * trước khi bắt đầu code, tùy theo mức phức tạp và loại sản phẩm.
 */
export function buildChecklist(input: BlueprintInput): ChecklistItem[] {
  const items: ChecklistItem[] = [
    {
      id: "node",
      label: "Node.js 20 LTS trở lên và npm",
      hint: "Kiểm tra bằng lệnh node -v. Next.js 15 yêu cầu tối thiểu Node 18.18.",
      required: true,
    },
    {
      id: "editor",
      label: "Claude Code, Cursor hoặc Codex đã cài đặt",
      hint: "Mở đúng thư mục dự án trước khi dán lệnh của Phase 1.",
      required: true,
    },
    {
      id: "github",
      label: "Tài khoản GitHub và repository riêng cho dự án",
      hint: "Cần để lưu mã nguồn và kết nối với Vercel ở Phase 5.",
      required: true,
    },
    {
      id: "rules-folder",
      label: "Đặt CLAUDE.md và các file 01–05 vào thư mục gốc",
      hint: "Giải nén file .zip vào thư mục dự án mới, không đặt trong thư mục con.",
      required: true,
    },
    {
      id: "vercel",
      label: "Tài khoản Vercel (miễn phí cho dự án cá nhân)",
      hint: "Chỉ cần đến Phase 5. Kiểm tra điều khoản sử dụng hiện hành trước khi dùng cho mục đích thương mại.",
      required: false,
    },
    {
      id: "domain",
      label: "Tên miền riêng (tùy chọn)",
      hint: "Có thể dùng tên miền *.vercel.app miễn phí trong giai đoạn đầu.",
      required: false,
    },
  ];

  if (input.complexity >= 2) {
    items.push({
      id: "supabase",
      label: "Tài khoản Supabase và đã tạo project",
      hint: "Ghi lại Project URL và anon key trong Settings > API.",
      required: true,
    });
    items.push({
      id: "env-local",
      label: "File .env.local với các biến môi trường theo mục 4 của 03",
      hint: "Tạo tay trên máy, không commit lên GitHub. Chỉ tạo file .env.example không chứa giá trị thật.",
      required: true,
    });
  }

  if (input.complexity === 3) {
    items.push({
      id: "orm",
      label: "Quyết định ORM và cơ sở dữ liệu (Drizzle hoặc Prisma)",
      hint: "Chốt một lựa chọn trước Phase 2 để không đổi giữa chừng.",
      required: true,
    });
  }

  if (input.complexity === 1) {
    items.push({
      id: "sheets",
      label: "Quyết định: dùng LocalStorage hay Google Sheets",
      hint: "LocalStorage không cần tài khoản; Google Sheets cần cấu hình khóa ở máy chủ trung gian.",
      required: false,
    });
  }

  if (input.productType === "landing") {
    items.push({
      id: "lead-target",
      label: "Nơi nhận lead (Google Sheets hoặc bảng Supabase)",
      hint: "Xác định trước để Phase 3 biết nối dữ liệu về đâu.",
      required: true,
    });
  }

  if (input.productType === "saas-mvp") {
    items.push({
      id: "payment",
      label: "Tài khoản cổng thanh toán (ví dụ Stripe) ở chế độ thử nghiệm",
      hint: "Dùng khóa test trước; chỉ chuyển sang khóa thật sau khi kiểm thử xong webhook.",
      required: true,
    });
    items.push({
      id: "webhook",
      label: "Địa chỉ webhook thanh toán và khóa ký",
      hint: "Cấu hình sau khi deploy lần đầu; cần để kiểm thử ở Phase 5.",
      required: true,
    });
  }

  return items;
}

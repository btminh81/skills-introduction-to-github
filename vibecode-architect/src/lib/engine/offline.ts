import {
  COMPLEXITY_OPTIONS,
  CURSOR_RULES_FILENAME,
  DESIGN_PALETTES,
  DESIGN_VIBE_OPTIONS,
  DOC_FILENAMES,
  PRODUCT_TYPE_OPTIONS,
} from "@/lib/constants";
import type {
  BlueprintDocument,
  BlueprintInput,
  ComplexityLevel,
  DocId,
  RoadmapPhase,
} from "@/types/blueprint";
import { PRODUCT_TEMPLATES, type EntitySpec, type ProductTemplate } from "./templates";

/* ------------------------------------------------------------------ */
/* Tiện ích Markdown                                                   */
/* ------------------------------------------------------------------ */

const bullets = (items: readonly string[]): string =>
  items.map((item) => `- ${item}`).join("\n");

const numbered = (items: readonly string[]): string =>
  items.map((item, i) => `${i + 1}. ${item}`).join("\n");

const table = (headers: readonly string[], rows: readonly (readonly string[])[]): string => {
  const head = `| ${headers.join(" | ")} |`;
  const sep = `| ${headers.map(() => "---").join(" | ")} |`;
  const body = rows.map((row) => `| ${row.map((cell) => cell.replace(/\|/g, "\\|")).join(" | ")} |`);
  return [head, sep, ...body].join("\n");
};

/* ------------------------------------------------------------------ */
/* 01 — PRD & Phạm vi                                                  */
/* ------------------------------------------------------------------ */

function renderPrd(input: BlueprintInput, t: ProductTemplate): string {
  const level = COMPLEXITY_OPTIONS[input.complexity];
  const product = PRODUCT_TYPE_OPTIONS[input.productType];
  return `# 01 · Tài liệu yêu cầu sản phẩm (PRD) — ${input.projectName}

## 1. Tóm tắt

- **Tên dự án:** ${input.projectName}
- **Loại sản phẩm:** ${product.label}
- **Đối tượng người dùng mục tiêu:** ${input.targetAudience}
- **Mức độ phức tạp:** ${level.label}
- **Mô tả ý tưởng (nguyên văn từ người dùng):**

> ${input.idea.trim().replace(/\n/g, "\n> ")}

**Nhận định của bộ khung:** ${t.summary}

## 2. Mục tiêu cốt lõi

${bullets(t.coreGoals)}

## 3. Luồng người dùng (User Flow)

${numbered(t.userFlow)}

## 4. Phạm vi In-Scope (PHẢI LÀM)

${bullets(t.inScope)}

## 5. Out-of-Scope (CẤM AI TỰ Ý THÊM)

> Các mục dưới đây KHÔNG được triển khai, kể cả khi thấy "hợp lý" hoặc "tiện". Muốn thêm, phải cập nhật tài liệu này và được người dùng duyệt trước.

${bullets(t.outOfScope)}

## 6. Chỉ số thành công

${bullets(t.successMetrics)}

## 7. Quy tắc phạm vi cho AI Agent

- Chỉ triển khai tính năng có trong mục 4.
- Nếu một yêu cầu nằm ngoài mục 4, dừng lại và hỏi người dùng thay vì tự thêm.
- Mọi thay đổi phạm vi phải được ghi vào file này trước khi viết mã.
`;
}

/* ------------------------------------------------------------------ */
/* 02 — Kiến trúc & Cây thư mục                                        */
/* ------------------------------------------------------------------ */

function stackRows(level: ComplexityLevel): string[][] {
  const common: string[][] = [
    ["Framework", "Next.js (App Router) — phiên bản chốt trong package.json"],
    ["Ngôn ngữ", "TypeScript ở chế độ strict, cấm dùng kiểu any"],
    ["Giao diện", "Tailwind CSS + Lucide Icons"],
    ["Kiểm tra dữ liệu", "Zod (hoặc tương đương) cho mọi đầu vào"],
    ["Triển khai", "Vercel (hoặc Cloudflare Pages cho bản tĩnh)"],
  ];
  if (level === 1) {
    return [
      ...common,
      ["Lưu trữ", "LocalStorage (trình duyệt) hoặc Google Sheets nếu cần nhập liệu chung"],
      ["Backend", "Không có — chỉ frontend"],
    ];
  }
  if (level === 2) {
    return [
      ...common,
      ["Xác thực", "Supabase Auth"],
      ["Cơ sở dữ liệu", "Supabase PostgreSQL với Row Level Security (RLS)"],
      ["Kết nối", "@supabase/ssr cho Next.js App Router"],
    ];
  }
  return [
    ...common,
    ["API", "Route Handlers / Server Actions của Next.js"],
    ["Cơ sở dữ liệu", "PostgreSQL + ORM (Drizzle hoặc Prisma), chốt một loại"],
    ["Xác thực", "Auth.js hoặc Supabase Auth, chốt một loại"],
    ["Bảo mật", "Rate limit, logging có cấu trúc, phân quyền theo vai trò ở server"],
  ];
}

function treeFor(input: BlueprintInput): string {
  const base = [
    "src/",
    "├── app/                      # Route của App Router (không chứa logic nghiệp vụ)",
    "│   ├── layout.tsx",
    "│   ├── page.tsx",
    "│   ├── not-found.tsx",
    "│   └── globals.css           # Chỉ chứa biến CSS theo 04_GiaoDien_DesignSystem.md",
    "├── components/",
    "│   ├── ui/                   # Thành phần tái sử dụng: Button, Input, Card, Badge",
    "│   └── features/             # Thành phần gắn với một tính năng cụ thể",
    "├── lib/",
    "│   ├── constants.ts          # Hằng số, tên route, cấu hình",
    "│   ├── validation.ts         # Schema kiểm tra dữ liệu đầu vào",
    "│   └── utils.ts              # Hàm tiện ích thuần, không có side effect",
    "├── services/                 # Truy cập dữ liệu; UI KHÔNG gọi trực tiếp DB",
    "├── hooks/                    # Custom hooks (tên bắt đầu bằng use)",
    "├── types/                    # Kiểu dữ liệu dùng chung",
    "└── __tests__/                # Kiểm thử đơn vị cho lib/ và services/",
  ];

  const productExtra: Record<typeof input.productType, string[]> = {
    landing: [
      "# Bổ sung cho Landing Page:",
      "components/features/sections/   # hero.tsx, benefits.tsx, how-it-works.tsx, faq.tsx, lead-form.tsx",
    ],
    "internal-app": [
      "# Bổ sung cho Web App nội bộ:",
      "app/(dashboard)/records/        # Danh sách, chi tiết, biểu mẫu bản ghi",
      "components/features/records/    # Bảng, bộ lọc, form, lịch sử thay đổi",
    ],
    "tool-dashboard": [
      "# Bổ sung cho Công cụ / Dashboard:",
      "lib/engine/                     # Hàm tính toán thuần (pure functions), có test",
      "components/features/calculator/ # Form nhập tham số, thẻ kết quả, biểu đồ",
    ],
    "saas-mvp": [
      "# Bổ sung cho SaaS MVP:",
      "app/(auth)/login/ · app/(auth)/register/",
      "app/(app)/dashboard/            # Khu vực làm việc (cần đăng nhập)",
      "app/(app)/settings/             # Hồ sơ và gói dịch vụ",
      "app/api/webhooks/payment/       # Webhook thanh toán, bắt buộc kiểm tra chữ ký",
    ],
  };

  const levelExtra: Record<ComplexityLevel, string[]> = {
    1: ["# Bổ sung cho Mức 1:", "lib/storage.ts                 # Đọc/ghi LocalStorage có kiểm tra kiểu"],
    2: [
      "# Bổ sung cho Mức 2:",
      "lib/supabase/client.ts          # Khởi tạo client phía trình duyệt",
      "lib/supabase/server.ts          # Khởi tạo client phía server (cookie)",
      "middleware.ts                   # Làm mới phiên đăng nhập và chặn route riêng tư",
      "supabase/migrations/            # File SQL migration, không sửa trực tiếp trên dashboard",
    ],
    3: [
      "# Bổ sung cho Mức 3:",
      "app/api/                        # Route Handlers, mỗi endpoint một thư mục",
      "server/                         # Logic nghiệp vụ phía server, không import vào client",
      "db/schema.ts                    # Định nghĩa bảng duy nhất cho ORM",
      "db/migrations/",
    ],
  };

  return [
    ...base,
    "",
    ...productExtra[input.productType],
    "",
    ...levelExtra[input.complexity],
  ].join("\n");
}

function renderArchitecture(input: BlueprintInput): string {
  const level = COMPLEXITY_OPTIONS[input.complexity];
  return `# 02 · Kiến trúc & Cây thư mục — ${input.projectName}

## 1. Tech stack đã chốt (KHÔNG ĐỔI GIỮA CHỪNG)

Mức đã chọn: **${level.label}**

${table(["Thành phần", "Công nghệ / Quy ước"], stackRows(input.complexity))}

> Mọi thay đổi stack phải được ghi vào file này và người dùng duyệt. AI Agent không được tự thay thế thư viện đã chốt.

## 2. Cây thư mục chuẩn

\`\`\`text
${treeFor(input)}
\`\`\`

## 3. Quy ước đặt tên

${table(
  ["Đối tượng", "Quy ước", "Ví dụ"],
  [
    ["File component", "PascalCase", "LeadForm.tsx"],
    ["File tiện ích, hook, service", "kebab-case", "use-records.ts, records-service.ts"],
    ["Hàm và biến", "camelCase", "calculateTotal"],
    ["Hằng số", "UPPER_SNAKE_CASE", "MAX_UPLOAD_SIZE"],
    ["Kiểu và interface", "PascalCase, không tiền tố I", "BlueprintInput"],
    ["Cột và bảng cơ sở dữ liệu", "snake_case, số nhiều cho bảng", "record_history"],
    ["Biến môi trường", "UPPER_SNAKE_CASE", "SUPABASE_SERVICE_ROLE_KEY"],
    ["Chữ hiển thị cho người dùng", "Tiếng Việt có dấu", "Lưu thay đổi"],
  ],
)}

## 4. Ranh giới các tầng (Layering)

\`\`\`text
UI (components, app) → hooks → services → lib / engine → (LocalStorage | Supabase | API)
\`\`\`

- Component không gọi trực tiếp cơ sở dữ liệu hoặc fetch tới bên thứ ba.
- Logic nghiệp vụ là hàm thuần, nằm trong lib/ hoặc engine/, có kiểm thử.
- Không import mã phía server vào component client.

## 5. Quy tắc tổ chức mã

- Mỗi module tối đa khoảng 300 dòng; vượt ngưỡng thì tách nhỏ.
- Export có tên (named export); không dùng default export cho hàm tiện ích.
- Không tạo file mới trước khi đọc cây thư mục và tìm xem đã có thành phần tương tự chưa.
`;
}

/* ------------------------------------------------------------------ */
/* 03 — Dữ liệu & Bảo mật                                              */
/* ------------------------------------------------------------------ */

function sqlTypeFor(column: string, raw: string): string {
  const value = raw.toLowerCase();
  if (value.startsWith("enum(")) {
    const inside = raw.slice(raw.indexOf("(") + 1, raw.lastIndexOf(")"));
    const values = inside
      .split(",")
      .map((v) => `'${v.trim()}'`)
      .join(", ");
    return `text CHECK (${column} IN (${values}))`;
  }
  if (value.startsWith("uuid")) return "uuid";
  if (value.startsWith("timestamp")) return "timestamptz";
  if (value.startsWith("boolean")) return "boolean";
  if (value.startsWith("jsonb")) return "jsonb";
  return "text";
}

/** Chuyển tên bảng snake_case hoặc tên thường sang PascalCase cho interface TypeScript. */
function pascalCase(name: string): string {
  return name
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

/** Ánh xạ kiểu mô tả trong template sang kiểu TypeScript hợp lệ. */
function tsTypeFor(raw: string): string {
  const value = raw.trim();
  if (value.toLowerCase().startsWith("enum(")) {
    const inside = value.slice(value.indexOf("(") + 1, value.lastIndexOf(")"));
    return inside
      .split(",")
      .map((v) => `"${v.trim()}"`)
      .join(" | ");
  }
  if (value.startsWith("Record<")) return value;
  if (value.toLowerCase().startsWith("number")) return "number";
  if (value.toLowerCase().startsWith("boolean")) return "boolean";
  if (value.toLowerCase().startsWith("jsonb")) return "Record<string, unknown>";
  return "string";
}

function sqlForEntity(entity: EntitySpec): string {
  const lines = entity.fields.map(([column, raw, note]) => {
    const parts = [`  ${column} ${sqlTypeFor(column, raw)}`];
    if (/PK/.test(raw) || /Khóa chính/.test(note)) parts.push("PRIMARY KEY");
    if (column === "id" && /uuid/i.test(raw) && /PK/.test(raw)) parts.push("DEFAULT gen_random_uuid()");
    if (/unique/i.test(raw)) parts.push("UNIQUE");
    if (/Bắt buộc/.test(note) && !/PRIMARY KEY/.test(parts.join(" "))) parts.push("NOT NULL");
    const fk = raw.match(/FK ([\w.]+)/);
    if (fk?.[1]) parts.push(`REFERENCES ${fk[1]}(id) ON DELETE CASCADE`);
    if (column === "created_at") parts.push("DEFAULT now()");
    return parts.join(" ");
  });
  return `CREATE TABLE ${entity.name} (\n${lines.join(",\n")}\n);\n\n-- Bật RLS nhưng CHƯA có policy nghĩa là chặn mọi truy cập từ client. Viết policy theo PRD trước khi chạy ứng dụng.\nALTER TABLE ${entity.name} ENABLE ROW LEVEL SECURITY;`;
}

function renderData(input: BlueprintInput, t: ProductTemplate): string {
  const level = input.complexity;
  // Công cụ tính toán không lưu dữ liệu lên máy chủ: luôn mô tả bằng State, kể cả ở Mức 2.
  const usesDatabase = level >= 2 && t.type !== "tool-dashboard";
  const header = `# 03 · Cấu trúc dữ liệu & Bảo mật — ${input.projectName}`;

  const dataSection = usesDatabase
    ? `## 1. Schema cơ sở dữ liệu

${t.entities
  .map(
    (e) => `### Bảng \`${e.name}\`

${e.purpose}

${table(["Trường", "Kiểu", "Ghi chú"], e.fields)}`,
  )
  .join("\n\n")}

### Bản nháp SQL (kiểm tra kỹ trước khi chạy)

\`\`\`sql
${t.entities.map(sqlForEntity).join("\n\n")}
\`\`\`
`
    : `## 1. Cấu trúc State (không dùng cơ sở dữ liệu)

Mức 1 không có máy chủ. Dữ liệu được mô tả bằng TypeScript interface và lưu trong LocalStorage.

\`\`\`ts
${t.entities
  .map(
    (e) =>
      `/** ${e.purpose} */\ninterface ${pascalCase(e.name)} {\n${e.fields
        .map(([k, v, n]) => `  ${k}: ${tsTypeFor(v)}; // ${n}`)
        .join("\n")}\n}`,
  )
  .join("\n\n")}
\`\`\`
`;

  const envRows: string[][] = [];
  if (level >= 2) {
    envRows.push(["NEXT_PUBLIC_SUPABASE_URL", "Client", "Địa chỉ dự án Supabase"]);
    envRows.push(["NEXT_PUBLIC_SUPABASE_ANON_KEY", "Client", "Khóa công khai, an toàn khi phơi ra nếu RLS đã bật"]);
    envRows.push(["SUPABASE_SERVICE_ROLE_KEY", "Chỉ server", "BẤT KỲ LÚC NÀO không được đưa vào mã client"]);
  }
  if (level === 3) {
    envRows.push(["DATABASE_URL", "Chỉ server", "Chuỗi kết nối PostgreSQL"]);
    envRows.push(["AUTH_SECRET", "Chỉ server", "Khóa ký phiên đăng nhập"]);
  }
  if (t.type === "saas-mvp") {
    envRows.push(["STRIPE_SECRET_KEY", "Chỉ server", "Khóa API cổng thanh toán"]);
    envRows.push(["STRIPE_WEBHOOK_SECRET", "Chỉ server", "Dùng để kiểm tra chữ ký webhook"]);
  }
  const envSection =
    envRows.length === 0
      ? "Dự án Mức 1 không có biến môi trường bắt buộc. Nếu dùng Google Sheets, khóa API phải đặt ở máy chủ trung gian, không đặt ở client."
      : table(["Biến", "Phạm vi", "Ghi chú"], envRows);

  return `${header}

${dataSection}
## 2. Quy tắc bảo mật bắt buộc

### 2.1. Chung cho mọi dự án

- Kiểm tra (validate) mọi dữ liệu đầu vào ở cả client lẫn server; client chỉ là lớp hỗ trợ trải nghiệm.
- Không hiển thị thông tin lỗi kỹ thuật (stack trace, câu SQL) cho người dùng cuối.
- Không đưa khóa bí mật vào mã nguồn, không commit file .env*.local.
- Escape hoặc sanitize mọi nội dung do người dùng nhập trước khi hiển thị lại.

### 2.2. Theo đặc thù sản phẩm

${bullets(t.securityRules)}

### 2.3. Phân quyền truy cập

${
  level >= 2
    ? "- Bật Row Level Security trên mọi bảng có dữ liệu người dùng.\n- Mỗi policy phải ghi rõ ai được SELECT, INSERT, UPDATE, DELETE và điều kiện nào.\n- Không dùng khóa service role ở trình duyệt; mọi thao tác đặc quyền đi qua server."
    : "- Không có phân quyền máy chủ ở Mức 1. Không lưu dữ liệu nhạy cảm trong LocalStorage.\n- Nếu sản phẩm phát sinh nhu cầu đăng nhập, phải nâng cấp lên Mức 2 trước khi triển khai."
}

## 3. Rủi ro dữ liệu cần xử lý

${bullets(t.dataRisks)}

## 4. Biến môi trường (.env)

${envSection}
`;
}

/* ------------------------------------------------------------------ */
/* 04 — Design System                                                  */
/* ------------------------------------------------------------------ */

function renderDesign(input: BlueprintInput, t: ProductTemplate): string {
  const palette = DESIGN_PALETTES[input.designVibe];
  return `# 04 · Quy chuẩn giao diện & Design System — ${input.projectName}

## 1. Phong cách

**${DESIGN_VIBE_OPTIONS[input.designVibe]}** — ${palette.description}

> Bảng màu dưới đây là giá trị khởi đầu. Người dùng có thể điều chỉnh một lần duy nhất trước khi code; sau đó mọi màn hình phải dùng đúng các giá trị này.

## 2. Bảng màu (Design Tokens)

${table(
  ["Vai trò", "Tên token", "Mã Hex", "Dùng cho"],
  [
    ["Primary", "--color-primary", palette.primary, "Nút chính, liên kết, điểm nhấn quan trọng"],
    ["Secondary", "--color-secondary", palette.secondary, "Nút phụ, nhãn, trạng thái trung tính"],
    ["Background", "--color-background", palette.background, "Nền trang"],
    ["Surface", "--color-surface", palette.surface, "Thẻ, khung, bảng"],
    ["Text", "--color-text", palette.text, "Chữ nội dung chính"],
    ["Accent", "--color-accent", palette.accent, "Thông báo thành công, điểm nhấn phụ"],
  ],
)}

Khai báo trong \`globals.css\`:

\`\`\`css
:root {
  --color-primary: ${palette.primary};
  --color-secondary: ${palette.secondary};
  --color-background: ${palette.background};
  --color-surface: ${palette.surface};
  --color-text: ${palette.text};
  --color-accent: ${palette.accent};
}
\`\`\`

## 3. Cặp font chữ

${table(
  ["Vai trò", "Font", "Ghi chú"],
  [
    ["Tiêu đề (Heading)", palette.headingFont, "Hỗ trợ đầy đủ tiếng Việt"],
    ["Nội dung (Body)", palette.bodyFont, "Đọc tốt ở cỡ 14–16px"],
    ["Mã và số liệu (Mono)", palette.monoFont, "Dùng cho code, mã nghiệp vụ, số liệu"],
  ],
)}

Tải font qua \`next/font/google\` để tránh tải chậm và nhấp nháy chữ.

## 4. Khoảng cách, bo góc và breakpoint

- **Thang khoảng cách (4px):** 4, 8, 12, 16, 24, 32, 48, 64.
- **Bo góc:** nhỏ 6px (nút nhỏ, nhãn), vừa 10px (thẻ, ô nhập), lớn 16px (khung lớn).
- **Chiều rộng nội dung tối đa:** 1200px.
- **Breakpoint:** sm 640px, md 768px, lg 1024px, xl 1280px.

## 5. Bố cục các màn hình chính

${t.screens
  .map(
    (s) => `### ${s.name}

Mục đích: ${s.purpose}

${bullets(s.elements)}`,
  )
  .join("\n\n")}

## 6. Trạng thái giao diện bắt buộc

Mọi màn hình có dữ liệu phải có đủ bốn trạng thái: **Loading** (khung xương), **Empty** (hướng dẫn hành động đầu tiên), **Error** (thông báo và nút thử lại), **Success** (xác nhận ngắn gọn).

## 7. Khả năng truy cập và chất lượng hiển thị

- Tương phản chữ tối thiểu 4.5:1 so với nền (WCAG AA).
- Mọi phần tử tương tác có trạng thái focus nhìn thấy được và điều hướng được bằng bàn phím.
- Hỗ trợ chế độ sáng và tối bằng cùng một bộ token.
- Không dùng màu làm tín hiệu duy nhất; kèm biểu tượng hoặc chữ.
- Biểu tượng dùng Lucide Icons, kích thước 16 hoặc 20px, không trộn bộ icon khác.
`;
}

/* ------------------------------------------------------------------ */
/* Luật thép: CLAUDE.md / .cursorrules                                 */
/* ------------------------------------------------------------------ */

function renderRules(input: BlueprintInput): string {
  return `# CLAUDE.md — Luật thép cho AI Coding Agent
> Dự án: ${input.projectName}. File này được đọc đầu tiên, mọi quyết định phải tuân thủ.
> Bản sao dành cho Cursor nằm trong ${CURSOR_RULES_FILENAME}.

## 1. Nguyên tắc tối thượng

1. **Đọc trước, viết sau.** Trước mỗi nhiệm vụ, đọc 01, 02, 03, 04 và cây thư mục hiện tại.
2. **Không tự ý xóa hoặc sửa logic cũ đang chạy ổn định.** Nếu cần thay đổi, nêu rõ lý do và chờ xác nhận.
3. **Làm theo module nhỏ.** Mỗi lần chỉ tạo hoặc sửa một module, kiểm tra xong mới sang module tiếp theo.
4. **Kiểm tra sau mỗi bước.** Chạy \`npx tsc --noEmit\` và lint; không để lại lỗi TypeScript.
5. **Không dùng dữ liệu giả để đánh lừa logic nghiệp vụ.** Dữ liệu mẫu (mock) chỉ được dùng cho giao diện tĩnh, phải đánh dấu \`// MOCK\` và bị xóa khi nối dữ liệu thật. Test dùng fixture riêng trong __tests__/.

## 2. Phạm vi

- Chỉ triển khai tính năng nằm trong mục In-Scope của 01.
- Gặp yêu cầu thuộc Out-of-Scope: dừng lại, hỏi người dùng.
- Không đổi stack đã chốt trong 02. Không thêm thư viện mới khi chưa được duyệt.

## 3. Quy trình làm việc cho mỗi thay đổi

1. Đọc file liên quan và liệt kê những gì sẽ thay đổi.
2. Viết kế hoạch ngắn (3 đến 6 bước).
3. Thực hiện từng bước, không sửa file ngoài phạm vi kế hoạch.
4. Chạy \`npx tsc --noEmit\`. Nếu lỗi, sửa trước khi làm tiếp.
5. Chạy \`npm run build\` khi kết thúc một phase.
6. Báo cáo: file đã tạo, file đã sửa, kết quả kiểm tra.

## 4. Cấm tuyệt đối

- Cấm dùng kiểu \`any\`, \`@ts-ignore\`, \`eval\`, \`new Function\`.
- Cấm đưa khóa bí mật vào mã client hoặc commit file .env.
- Cấm gọi cơ sở dữ liệu trực tiếp từ component.
- Cấm bỏ qua kiểm tra dữ liệu đầu vào vì "đã có giao diện chặn".
- Cấm tắt test, lint hoặc kiểm tra kiểu để build qua.
- Cấm tạo file trùng chức năng với file đã có.

## 5. Quy ước mã nguồn

- TypeScript strict; mọi hàm công khai có kiểu trả về rõ ràng.
- Dùng named export; component là hàm, không dùng class.
- Tên file, biến, bảng dữ liệu theo đúng bảng quy ước trong 02.
- Chữ hiển thị cho người dùng là tiếng Việt có dấu.

## 6. Giao diện

- Chỉ dùng màu từ bảng token trong 04; không hardcode mã màu trong component.
- Mọi màn hình có dữ liệu phải có đủ Loading, Empty, Error, Success.
- Kiểm tra hiển thị ở 375px, 768px và 1280px trước khi báo hoàn thành.

## 7. Bảo mật

- Tuân thủ mục 2 của 03. Mọi endpoint ghi dữ liệu phải kiểm tra quyền ở server.
- Không tin vai trò gửi từ client.

## 8. Báo cáo cuối mỗi phase

Kết thúc mỗi phase, trả lời đủ 4 mục: (a) đã làm gì, (b) file đã tạo hoặc sửa, (c) kết quả typecheck và build, (d) việc còn tồn đọng hoặc câu hỏi cần người dùng quyết định.
`;
}

/* ------------------------------------------------------------------ */
/* 05 — Lộ trình Phase & Prompt                                        */
/* ------------------------------------------------------------------ */

const PHASE_PREAMBLE =
  "Trước khi viết bất kỳ dòng code nào, hãy đọc CLAUDE.md và các tài liệu 01, 02, 03, 04 trong thư mục gốc. Chỉ triển khai đúng phạm vi In-Scope; không làm các mục Out-of-Scope.";
const PHASE_POSTAMBLE =
  'Khi hoàn thành: chạy "npx tsc --noEmit" và "npm run build". Nếu có lỗi phải sửa dứt điểm. Báo cáo theo mục 8 của CLAUDE.md, sau đó DỪNG và chờ tôi xác nhận trước khi sang phase tiếp theo.';

function buildPhases(input: BlueprintInput, t: ProductTemplate): RoadmapPhase[] {
  const name = input.projectName;
  const phases: Array<Omit<RoadmapPhase, "prompt" | "index"> & { tasks: string[] }> = [
    {
      title: "Khởi tạo dự án & Dựng giao diện tĩnh",
      tasks: [
        `Tạo dự án ${name} bằng Next.js App Router, TypeScript strict, Tailwind CSS, Lucide Icons theo đúng 02.`,
        "Tạo cây thư mục chuẩn của 02; các thư mục chưa dùng có thể để trống bằng file .gitkeep.",
        "Khai báo design tokens trong globals.css theo mục 2 của 04; cấu hình font theo mục 3 của 04.",
        "Dựng layout chung và các màn hình sau bằng dữ liệu mẫu được đánh dấu // MOCK (chỉ giao diện, chưa có logic):",
        ...t.screens.map((s) => `  - ${s.name}: ${s.elements.join(", ")}`),
      ],
    },
    {
      title: "Xây dựng State & Logic xử lý cốt lõi",
      tasks: [
        "Định nghĩa kiểu dữ liệu TypeScript theo mục 1 của 03 trong thư mục types/.",
        "Viết hàm kiểm tra dữ liệu đầu vào (validation) cho mọi form, trả về thông báo lỗi tiếng Việt.",
        "Viết logic nghiệp vụ dưới dạng hàm thuần trong lib/ hoặc engine/, kèm kiểm thử đơn vị cho các trường hợp biên.",
        "Cài đặt quản lý state phía client (useState, useReducer hoặc store nhỏ); không thêm thư viện state nếu chưa được duyệt.",
        "Luồng nghiệp vụ cần cover:",
        ...t.userFlow.map((step, i) => `  - Bước ${i + 1}: ${step}`),
      ],
    },
    {
      title: "Kết nối dữ liệu / Database / API",
      tasks:
        input.complexity === 1
          ? [
              "Tạo lớp lưu trữ lib/storage.ts đọc và ghi LocalStorage, có kiểm tra kiểu và xử lý dữ liệu hỏng (JSON parse lỗi).",
              "Thay dữ liệu MOCK bằng dữ liệu từ lib/storage.ts; xóa toàn bộ comment // MOCK tương ứng.",
              "Không gửi dữ liệu người dùng tới bất kỳ máy chủ nào.",
            ]
          : [
              "Tạo schema theo 03 trong supabase/migrations/ (hoặc db/schema.ts với Mức 3); mọi bảng bật RLS và có policy rõ ràng.",
              ...t.entities.map((e) => `  - Bảng ${e.name}: ${e.purpose}`),
              "Tạo lớp services/ cho từng thực thể; component chỉ gọi services, không gọi trực tiếp client database.",
              "Thay dữ liệu MOCK bằng dữ liệu thật; xóa toàn bộ comment // MOCK tương ứng.",
              "Kiểm tra quyền ở server trước mỗi thao tác ghi.",
            ],
    },
    {
      title: "Responsive, xử lý lỗi & bảo mật",
      tasks: [
        "Kiểm tra bố cục ở 375px, 768px và 1280px; sửa mọi chỗ tràn ngang hoặc chữ bị vỡ.",
        "Triển khai đủ bốn trạng thái Loading, Empty, Error, Success cho mọi màn hình có dữ liệu (mục 6 của 04).",
        "Bọc lỗi bằng error boundary và trang not-found.tsx; thông báo lỗi bằng tiếng Việt, không lộ chi tiết kỹ thuật.",
        "Rà soát bảo mật theo mục 2 của 03:",
        ...t.securityRules.map((r) => `  - ${r}`),
        "Thêm giới hạn tần suất cho các form và endpoint nhạy cảm nếu có.",
      ],
    },
    {
      title: "Kiểm thử toàn diện & Hướng dẫn Deploy",
      tasks: [
        "Chạy toàn bộ kiểm thử đơn vị; bổ sung kiểm thử cho các luồng trong mục 3 của 01.",
        "Kiểm tra các chỉ số thành công trong mục 6 của 01 có thể đo được (sự kiện, log hoặc công cụ đo).",
        "Chuẩn bị file .env.example liệt kê biến môi trường theo 03 nhưng không chứa giá trị thật.",
        "Hướng dẫn deploy lên Vercel: kết nối repository GitHub, khai báo biến môi trường trong phần Settings, kiểm tra preview trước khi promote lên production.",
        "Viết checklist hậu triển khai: kiểm tra RLS, kiểm tra webhook (nếu có), kiểm tra trang lỗi và đường dẫn sai.",
      ],
    },
  ];

  return phases.map((phase, i) => {
    const prompt = [
      `# Phase ${i + 1} — ${phase.title}`,
      "",
      PHASE_PREAMBLE,
      "",
      "Nhiệm vụ:",
      ...phase.tasks.map((task) => (task.startsWith("  ") ? task : `- ${task}`)),
      "",
      PHASE_POSTAMBLE,
    ].join("\n");
    return { index: i + 1, title: phase.title, prompt };
  });
}

function renderRoadmap(input: BlueprintInput, phases: RoadmapPhase[]): string {
  const body = phases
    .map(
      (p) => `## Phase ${p.index}: ${p.title}

Copy toàn bộ khối lệnh dưới đây và dán vào AI Coding Agent:

\`\`\`text
${p.prompt}
\`\`\``,
    )
    .join("\n\n");
  return `# 05 · Lộ trình thực thi & Chuỗi Prompt — ${input.projectName}

Đi theo đúng thứ tự. Không nhảy phase, không gộp phase. Chỉ chuyển sang phase tiếp theo khi phase hiện tại đã pass typecheck, build và được bạn xác nhận.

${body}
`;
}

/* ------------------------------------------------------------------ */
/* Điều phối                                                           */
/* ------------------------------------------------------------------ */

export function buildOfflineDocuments(input: BlueprintInput): {
  documents: BlueprintDocument[];
  phases: RoadmapPhase[];
} {
  const template = PRODUCT_TEMPLATES[input.productType];
  const phases = buildPhases(input, template);

  const contents: Record<DocId, string> = {
    prd: renderPrd(input, template),
    architecture: renderArchitecture(input),
    data: renderData(input, template),
    design: renderDesign(input, template),
    rules: renderRules(input),
    roadmap: renderRoadmap(input, phases),
  };

  const documents: BlueprintDocument[] = (Object.keys(DOC_FILENAMES) as DocId[]).map((id) => ({
    id,
    filename: DOC_FILENAMES[id].filename,
    label: DOC_FILENAMES[id].label,
    content: contents[id],
  }));

  return { documents, phases };
}

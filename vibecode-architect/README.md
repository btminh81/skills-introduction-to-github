# VibeCode Architect

Công cụ biến ý tưởng thô thành **Bộ khung Vibe Code chuẩn**: sáu tài liệu liên kết (PRD, kiến trúc, dữ liệu và bảo mật, design system, luật thép `CLAUDE.md`/`.cursorrules`, lộ trình Prompt 5 Phase) để AI Coding Agent viết mã nhất quán từ đầu đến cuối.

## Tính năng

- Wizard 4 bước: ý tưởng, sản phẩm và đối tượng, kỹ thuật và giao diện, chế độ và tạo.
- Hai chế độ sinh bộ khung:
  - **Offline thông minh:** sinh ngay từ bộ mẫu cho 4 loại sản phẩm, không cần khóa.
  - **AI Enhanced:** dùng API Key cá nhân (OpenAI, Anthropic hoặc Gemini) để tùy biến bộ khung. Khóa lưu trong `localStorage`. Nếu AI lỗi, hệ thống tự chuyển sang Offline và ghi rõ lý do.
- Xem trước 7 tab (6 tài liệu và Checklist sẵn sàng), có nút Copy, tải `.md` và chế độ chỉnh sửa trực tiếp.
- Lộ trình 5 Phase với nút copy riêng cho từng Phase.
- Lịch sử bộ khung lưu trong `localStorage`, mở lại, nạp lại thông tin hoặc xóa.
- Tải toàn bộ `.zip` gồm các file đặt tên chuẩn, kèm `.cursorrules` và `README_BO_KHUNG.md`.
- Chế độ sáng/tối, bố cục hai cột trên desktop và xếp dọc trên mobile.

## Công nghệ

Next.js 15 (App Router), React 19, TypeScript strict, Tailwind CSS 4, Lucide Icons, `react-markdown` với `remark-gfm` và `rehype-highlight`, `jszip`.

## Chạy cục bộ

Yêu cầu Node.js 20 LTS trở lên.

```bash
cd vibecode-architect
npm install
npm run dev          # http://localhost:3000
```

Kiểm tra trước khi bàn giao:

```bash
npm run typecheck    # npx tsc --noEmit
npm run build
```

## Cấu trúc thư mục chính

```
src/
├── app/            layout.tsx, page.tsx (điều phối), globals.css
├── components/     WizardForm, PreviewPanel, HistorySidebar, SettingsDialog, ...
├── lib/
│   ├── constants.ts    danh mục, bảng màu, tên file chuẩn
│   ├── validation.ts   kiểm tra dữ liệu Wizard
│   ├── checklist.ts    Readiness Checklist
│   ├── storage.ts      lịch sử, cấu hình AI, giao diện (localStorage)
│   ├── export.ts       tải file, sao chép, nén .zip
│   └── engine/
│       ├── templates.ts   bộ mẫu cho 4 loại sản phẩm
│       ├── offline.ts     sinh 6 tài liệu và 5 Phase
│       ├── ai.ts          gọi OpenAI / Anthropic / Gemini, phân tích JSON
│       └── index.ts       điều phối hai chế độ
└── types/blueprint.ts  kiểu dữ liệu lõi
```

## Lưu ý về bảo mật

- Chế độ AI gửi yêu cầu **trực tiếp từ trình duyệt** tới nhà cung cấp. Khóa API nằm trong `localStorage` của trình duyệt, nên chỉ nên dùng trên máy cá nhân, và nên đặt giới hạn chi tiêu trong tài khoản nhà cung cấp.
- Ứng dụng không có máy chủ riêng và không lưu dữ liệu người dùng lên đâu cả.
- Các bảng giá trị màu trong tài liệu 04 là giá trị khởi đầu. Hãy điều chỉnh trước khi bắt đầu code.

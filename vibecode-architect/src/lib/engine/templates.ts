import type { ProductType } from "@/types/blueprint";

export interface ScreenSpec {
  name: string;
  purpose: string;
  elements: string[];
}

export interface EntitySpec {
  name: string;
  purpose: string;
  /** [tên trường, kiểu dữ liệu, ghi chú] */
  fields: [string, string, string][];
}

/**
 * Bộ mẫu chuẩn cho từng loại sản phẩm (chế độ Offline).
 * Nội dung mang tính khung chuẩn; phần đặc thù được ghép với dữ liệu người dùng nhập.
 */
export interface ProductTemplate {
  type: ProductType;
  summary: string;
  coreGoals: string[];
  inScope: string[];
  outOfScope: string[];
  userFlow: string[];
  screens: ScreenSpec[];
  entities: EntitySpec[];
  securityRules: string[];
  dataRisks: string[];
  successMetrics: string[];
}

export const PRODUCT_TEMPLATES: Record<ProductType, ProductTemplate> = {
  landing: {
    type: "landing",
    summary:
      "Trang đích một màn hình dài, tập trung dẫn người xem đến một hành động duy nhất (đăng ký, nhắn tin, đặt mua).",
    coreGoals: [
      "Truyền đạt giá trị cốt lõi trong 5 giây đầu tiên.",
      "Thu thập thông tin liên hệ hoặc đơn đặt hàng qua một form duy nhất.",
      "Tối ưu tốc độ tải và hiển thị tốt trên điện thoại.",
    ],
    inScope: [
      "Section Hero với tiêu đề, mô tả ngắn và nút kêu gọi hành động (CTA) chính.",
      "Section lợi ích (3–6 thẻ), section cách hoạt động, section câu hỏi thường gặp (FAQ).",
      "Form thu thập thông tin có kiểm tra dữ liệu đầu vào phía client và server.",
      "Thông báo cảm ơn sau khi gửi form; ghi nhận lead vào bảng hoặc Google Sheets.",
      "Meta tags SEO cơ bản, Open Graph, trang 404.",
    ],
    outOfScope: [
      "Không xây dựng hệ thống đăng nhập hay tài khoản người dùng.",
      "Không tự thêm blog, giỏ hàng nhiều bước hoặc chatbot nếu chưa được ghi trong PRD.",
      "Không tích hợp quảng cáo, pixel theo dõi bên thứ ba khi chưa có yêu cầu rõ ràng.",
    ],
    userFlow: [
      "Khách truy cập từ quảng cáo hoặc mạng xã hội.",
      "Đọc phần Hero và các lợi ích chính.",
      "Cuộn xuống xem cách hoạt động và FAQ.",
      "Điền form và bấm CTA.",
      "Nhận thông báo xác nhận; hệ thống ghi nhận lead.",
    ],
    screens: [
      {
        name: "Trang chủ (một trang)",
        purpose: "Chuyển đổi khách truy cập thành lead hoặc đơn hàng.",
        elements: ["Header tối giản với logo và nút CTA", "Hero", "Lợi ích", "Cách hoạt động", "FAQ", "Form liên hệ", "Footer"],
      },
      {
        name: "Trang cảm ơn / 404",
        purpose: "Xác nhận đã gửi thông tin và xử lý đường dẫn sai.",
        elements: ["Thông báo thành công", "Nút quay lại trang chủ"],
      },
    ],
    entities: [
      {
        name: "leads",
        purpose: "Lưu thông tin khách đã gửi form.",
        fields: [
          ["id", "uuid (PK)", "Khóa chính"],
          ["full_name", "text", "Bắt buộc, tối đa 120 ký tự"],
          ["email", "text", "Bắt buộc, kiểm tra định dạng"],
          ["phone", "text", "Tùy chọn, chuẩn hóa số điện thoại"],
          ["message", "text", "Tùy chọn, tối đa 1000 ký tự"],
          ["source", "text", "Tham số UTM hoặc nguồn truy cập"],
          ["created_at", "timestamp", "Mặc định thời điểm hiện tại"],
        ],
      },
    ],
    securityRules: [
      "Chống spam form: honeypot field và giới hạn tần suất gửi theo IP.",
      "Không lưu thông tin cá nhân vào localStorage của trình duyệt.",
      "Sanitize toàn bộ nội dung trước khi hiển thị lại.",
    ],
    dataRisks: [
      "Lead trùng lặp khi khách bấm gửi nhiều lần.",
      "Form gửi thất bại khi mất mạng — cần thông báo rõ cho người dùng.",
    ],
    successMetrics: [
      "Tỷ lệ chuyển đổi (lead / lượt truy cập).",
      "Thời gian tải trang đầu tiên (LCP) dưới 2,5 giây trên mạng di động.",
    ],
  },

  "internal-app": {
    type: "internal-app",
    summary:
      "Ứng dụng nội bộ cho nhân viên: quản lý danh sách đối tượng (khách hàng, đơn hàng, sản phẩm, nhân sự), có tìm kiếm, lọc, cập nhật trạng thái và báo cáo cơ bản.",
    coreGoals: [
      "Số hóa quy trình ghi chép và theo dõi công việc hàng ngày.",
      "Giảm sai sót nhập liệu nhờ kiểm tra dữ liệu và ràng buộc nghiệp vụ.",
      "Cho phép tra cứu, lọc và xuất dữ liệu trong vài thao tác.",
    ],
    inScope: [
      "Danh sách, tìm kiếm, lọc, phân trang cho các đối tượng chính.",
      "Thêm, sửa, xóa (xóa mềm) bản ghi; lịch sử thay đổi trạng thái.",
      "Bảng điều khiển tổng quan với các chỉ số đếm và biểu đồ đơn giản.",
      "Xuất dữ liệu ra CSV.",
      "Phân quyền tối thiểu: quản trị viên và nhân viên.",
    ],
    outOfScope: [
      "Không xây dựng module kế toán, thuế hoặc bảng lương chi tiết nếu PRD chưa ghi rõ.",
      "Không tích hợp ERP, máy in tem hay thiết bị phần cứng ở giai đoạn MVP.",
      "Không làm ứng dụng di động gốc (native).",
    ],
    userFlow: [
      "Nhân viên đăng nhập bằng tài khoản được cấp.",
      "Xem bảng điều khiển tổng quan.",
      "Tìm kiếm hoặc lọc danh sách đối tượng.",
      "Mở chi tiết, cập nhật thông tin hoặc trạng thái.",
      "Xuất báo cáo CSV khi cần đối chiếu.",
    ],
    screens: [
      {
        name: "Đăng nhập",
        purpose: "Xác thực người dùng nội bộ.",
        elements: ["Form email và mật khẩu", "Thông báo lỗi chung, không lộ chi tiết"],
      },
      {
        name: "Bảng điều khiển",
        purpose: "Tổng quan công việc trong ngày.",
        elements: ["Thẻ chỉ số", "Biểu đồ xu hướng 30 ngày", "Danh sách việc cần xử lý"],
      },
      {
        name: "Danh sách đối tượng",
        purpose: "Tra cứu, lọc và thao tác hàng loạt.",
        elements: ["Ô tìm kiếm", "Bộ lọc theo trạng thái và ngày", "Bảng có phân trang", "Nút xuất CSV"],
      },
      {
        name: "Chi tiết / Biểu mẫu",
        purpose: "Thêm hoặc sửa một bản ghi.",
        elements: ["Form có kiểm tra dữ liệu", "Lịch sử thay đổi", "Nút lưu và hủy"],
      },
    ],
    entities: [
      {
        name: "users",
        purpose: "Tài khoản nhân viên và vai trò.",
        fields: [
          ["id", "uuid (PK)", "Trùng với auth.users nếu dùng Supabase"],
          ["full_name", "text", "Bắt buộc"],
          ["role", "enum(admin, staff)", "Mặc định staff"],
          ["is_active", "boolean", "Khóa tài khoản thay vì xóa"],
        ],
      },
      {
        name: "records",
        purpose: "Bản ghi nghiệp vụ chính (đơn hàng, khách hàng, sản phẩm… tùy dự án).",
        fields: [
          ["id", "uuid (PK)", "Khóa chính"],
          ["code", "text (unique)", "Mã nghiệp vụ tự sinh"],
          ["status", "enum", "Trạng thái theo quy trình đã thống nhất"],
          ["payload", "jsonb", "Thuộc tính mở rộng; chỉ dùng cho trường không cần truy vấn nhiều"],
          ["created_by", "uuid (FK users)", "Người tạo"],
          ["deleted_at", "timestamp", "Xóa mềm"],
        ],
      },
      {
        name: "record_history",
        purpose: "Nhật ký thay đổi để truy vết.",
        fields: [
          ["id", "uuid (PK)", "Khóa chính"],
          ["record_id", "uuid (FK records)", "Bản ghi được thay đổi"],
          ["changed_by", "uuid (FK users)", "Người thay đổi"],
          ["change", "jsonb", "Giá trị trước và sau"],
          ["created_at", "timestamp", "Thời điểm thay đổi"],
        ],
      },
    ],
    securityRules: [
      "Mọi thao tác ghi dữ liệu phải kiểm tra quyền ở server hoặc qua Row Level Security.",
      "Không tin tưởng vai trò (role) gửi từ client; luôn đọc vai trò từ phiên đăng nhập.",
      "Ghi nhật ký cho thao tác sửa và xóa.",
    ],
    dataRisks: [
      "Dữ liệu nhập tay không đồng nhất: cần danh mục chuẩn (dropdown) thay cho ô tự do.",
      "Nhiều người sửa cùng bản ghi: cần cơ chế cập nhật có kiểm tra phiên bản (optimistic lock).",
    ],
    successMetrics: [
      "Thời gian tìm một bản ghi dưới 10 giây.",
      "Tỷ lệ bản ghi thiếu trường bắt buộc bằng 0 sau khi triển khai.",
    ],
  },

  "tool-dashboard": {
    type: "tool-dashboard",
    summary:
      "Công cụ tính toán hoặc bảng điều khiển dữ liệu: người dùng nhập tham số, hệ thống tính toán tức thì và hiển thị kết quả cùng biểu đồ, có thể xuất kết quả.",
    coreGoals: [
      "Cho kết quả tính toán chính xác, có công thức và đơn vị rõ ràng.",
      "Trực quan hóa dữ liệu để ra quyết định nhanh.",
      "Chạy được ngay, không phụ thuộc máy chủ ở giai đoạn đầu.",
    ],
    inScope: [
      "Bộ nhập tham số có kiểm tra miền giá trị (min, max, đơn vị).",
      "Engine tính toán thuần (pure functions) có kiểm thử đơn vị.",
      "Hiển thị kết quả, biểu đồ và bảng số liệu.",
      "Lưu và tải lại bộ tham số đã dùng (LocalStorage).",
      "Xuất kết quả ra CSV hoặc ảnh PNG.",
    ],
    outOfScope: [
      "Không lưu dữ liệu cá nhân hoặc dữ liệu nhạy cảm lên máy chủ.",
      "Không tự thêm mô hình dự báo phức tạp nếu PRD không yêu cầu.",
      "Không tích hợp nguồn dữ liệu trực tuyến thời gian thực ở giai đoạn MVP.",
    ],
    userFlow: [
      "Người dùng chọn kịch bản hoặc nhập tham số.",
      "Hệ thống kiểm tra và tính toán ngay khi thay đổi giá trị.",
      "Xem kết quả, biểu đồ và diễn giải.",
      "Lưu hoặc xuất kết quả.",
    ],
    screens: [
      {
        name: "Màn hình chính",
        purpose: "Nhập tham số và xem kết quả trên cùng một trang.",
        elements: ["Bảng nhập tham số bên trái", "Thẻ kết quả", "Biểu đồ", "Nút xuất"],
      },
      {
        name: "Lịch sử tính toán",
        purpose: "Xem và tải lại các lần tính trước.",
        elements: ["Danh sách bản ghi", "Nút tải lại", "Nút xóa"],
      },
    ],
    entities: [
      {
        name: "CalculationInput",
        purpose: "Cấu trúc tham số đầu vào (TypeScript interface, không cần DB).",
        fields: [
          ["scenarioId", "string", "Định danh kịch bản"],
          ["values", "Record<string, number>", "Giá trị từng tham số, đã kiểm tra miền"],
          ["unit", "string", "Đơn vị hiển thị"],
        ],
      },
      {
        name: "CalculationResult",
        purpose: "Kết quả tính toán và công thức áp dụng.",
        fields: [
          ["outputs", "Record<string, number>", "Các chỉ số đầu ra"],
          ["formulaVersion", "string", "Phiên bản công thức, để truy vết"],
          ["computedAt", "string (ISO)", "Thời điểm tính"],
        ],
      },
    ],
    securityRules: [
      "Kiểm tra mọi giá trị số: chặn NaN, Infinity và số âm ở nơi không hợp lệ.",
      "Không dùng eval hoặc new Function để tính công thức do người dùng nhập.",
      "Không ghi dữ liệu nhạy cảm vào localStorage ở dạng rõ.",
    ],
    dataRisks: [
      "Sai đơn vị (m và cm, độ C và K) làm sai kết quả — cần ghi đơn vị trên mọi ô nhập.",
      "Số thập phân dấu phẩy và dấu chấm gây nhầm lẫn khi nhập liệu tiếng Việt.",
    ],
    successMetrics: [
      "Sai số tính toán so với bảng tham chiếu nằm trong ngưỡng đã định trong PRD.",
      "Kết quả hiển thị dưới 100 ms sau khi thay đổi tham số.",
    ],
  },

  "saas-mvp": {
    type: "saas-mvp",
    summary:
      "Sản phẩm SaaS giai đoạn MVP: người dùng đăng ký, đăng nhập, sử dụng tính năng lõi theo gói dịch vụ và thanh toán định kỳ.",
    coreGoals: [
      "Kiểm chứng giá trị lõi với người dùng thật trong thời gian ngắn.",
      "Có đăng nhập an toàn, phân quyền theo gói và thanh toán tự động.",
      "Kiến trúc đủ gọn để mở rộng mà không phải viết lại từ đầu.",
    ],
    inScope: [
      "Đăng ký, đăng nhập, quên mật khẩu, xác thực email (Supabase Auth hoặc tương đương).",
      "Một tính năng lõi hoàn chỉnh, không dàn trải nhiều tính năng.",
      "Trang hồ sơ và quản lý gói dịch vụ.",
      "Tích hợp cổng thanh toán (Stripe hoặc tương đương) qua webhook có xác thực chữ ký.",
      "Trang quản trị tối thiểu: xem người dùng và trạng thái gói.",
    ],
    outOfScope: [
      "Không làm đa ngôn ngữ, đa tiền tệ ở giai đoạn MVP.",
      "Không làm ứng dụng di động gốc hoặc tích hợp bên thứ ba ngoài danh sách đã duyệt.",
      "Không tự xây hệ thống đăng nhập riêng nếu đã có nhà cung cấp xác thực.",
      "Không làm gói doanh nghiệp (SSO, audit log nâng cao) trước khi có khách hàng trả phí.",
    ],
    userFlow: [
      "Khách đăng ký bằng email và xác thực.",
      "Đăng nhập vào khu vực làm việc.",
      "Sử dụng tính năng lõi theo giới hạn của gói miễn phí.",
      "Nâng cấp gói qua trang thanh toán.",
      "Webhook xác nhận thanh toán và cập nhật quyền truy cập.",
    ],
    screens: [
      {
        name: "Đăng ký / Đăng nhập",
        purpose: "Cổng vào của người dùng.",
        elements: ["Form đăng nhập", "Đăng nhập qua mạng xã hội (tùy chọn)", "Liên kết quên mật khẩu"],
      },
      {
        name: "Khu vực làm việc",
        purpose: "Tính năng lõi của sản phẩm.",
        elements: ["Thanh điều hướng", "Khu vực nội dung chính", "Chỉ báo gói hiện tại và hạn mức"],
      },
      {
        name: "Cài đặt & Gói dịch vụ",
        purpose: "Quản lý hồ sơ và nâng cấp gói.",
        elements: ["Form hồ sơ", "Bảng so sánh gói", "Nút nâng cấp", "Lịch sử thanh toán"],
      },
      {
        name: "Quản trị",
        purpose: "Theo dõi người dùng và doanh thu cơ bản.",
        elements: ["Bảng người dùng", "Bộ lọc theo gói", "Chỉ số đăng ký mới"],
      },
    ],
    entities: [
      {
        name: "profiles",
        purpose: "Hồ sơ mở rộng của người dùng, liên kết với bảng xác thực.",
        fields: [
          ["id", "uuid (PK, FK auth.users)", "Trùng ID xác thực"],
          ["display_name", "text", "Tên hiển thị"],
          ["plan", "enum(free, pro, team)", "Gói hiện tại"],
          ["created_at", "timestamp", "Thời điểm tạo"],
        ],
      },
      {
        name: "subscriptions",
        purpose: "Trạng thái thanh toán, cập nhật qua webhook.",
        fields: [
          ["id", "text (PK)", "ID từ cổng thanh toán"],
          ["user_id", "uuid (FK profiles)", "Chủ sở hữu"],
          ["status", "enum", "active, past_due, canceled…"],
          ["current_period_end", "timestamp", "Hết hạn chu kỳ"],
        ],
      },
      {
        name: "core_items",
        purpose: "Dữ liệu của tính năng lõi (đặt tên theo nghiệp vụ thực tế).",
        fields: [
          ["id", "uuid (PK)", "Khóa chính"],
          ["owner_id", "uuid (FK profiles)", "Bắt buộc có để áp dụng RLS"],
          ["content", "text", "Nội dung chính, kiểm tra độ dài"],
          ["created_at", "timestamp", "Thời điểm tạo"],
        ],
      },
    ],
    securityRules: [
      "Bật Row Level Security cho mọi bảng chứa dữ liệu người dùng; mỗi người chỉ đọc và ghi dữ liệu của chính mình.",
      "Webhook thanh toán phải xác thực chữ ký trước khi cập nhật bất kỳ bản ghi nào.",
      "Khóa bí mật (service role, secret key của cổng thanh toán) chỉ tồn tại phía server, không bao giờ đưa vào mã client.",
      "Áp dụng giới hạn tần suất cho đăng nhập và API nhạy cảm.",
    ],
    dataRisks: [
      "Thiếu RLS khiến dữ liệu người dùng bị lộ qua API công khai.",
      "Webhook đến trùng hoặc không theo thứ tự: cần xử lý theo idempotency.",
    ],
    successMetrics: [
      "Tỷ lệ kích hoạt: người dùng hoàn thành tính năng lõi lần đầu trong 7 ngày.",
      "Tỷ lệ chuyển từ gói miễn phí sang gói trả phí.",
    ],
  },
};

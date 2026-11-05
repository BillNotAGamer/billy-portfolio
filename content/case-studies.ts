import type { Locale, Project } from "@/content/portfolio";
import type { EvidenceAssetId } from "@/content/project-evidence";

export type CaseStudyRecord = {
  slug: Project["slug"];
  cover: {
    runningLabel: string;
    proposition: string;
    introduction: string;
  };
  navigation: Array<{ id: string; label: string }>;
  context: {
    eyebrow: string;
    title: string;
    body: string;
    constraints: string[];
  };
  responsibility: {
    eyebrow: string;
    title: string;
    body: string;
    points: string[];
  };
  experience: {
    eyebrow: string;
    title: string;
    body: string;
  };
  system: {
    eyebrow: string;
    title: string;
    body: string;
    decisions: Array<{ index: string; title: string; body: string }>;
  };
  outcomes: {
    eyebrow: string;
    title: string;
    qualifier: string;
    items: string[];
  };
  evidenceId: EvidenceAssetId;
  relatedLabel: string;
  relatedAction: string;
  interaction:
    | {
        kind: "cross-section";
        title: string;
        intro: string;
        controlLabel: string;
        modes: Array<{
          id: "experience" | "system" | "evidence";
          label: string;
          kicker: string;
          title: string;
          body: string;
          annotation: string;
        }>;
        layers: Array<{ label: string; detail: string }>;
        disclaimer: string;
      }
    | {
        kind: "sequence";
        title: string;
        intro: string;
        controlLabel: string;
        visual: "hospitality" | "portal";
        signalLabels: [string, string];
        steps: Array<{
          label: string;
          title: string;
          body: string;
          signal: string;
        }>;
        disclaimer: string;
      };
};

const records: Record<Locale, Record<Project["slug"], CaseStudyRecord>> = {
  en: {
    "freight-operations": {
      slug: "freight-operations",
      cover: {
        runningLabel: "Case file 01 / Operational systems",
        proposition: "Operational complexity, made inspectable.",
        introduction:
          "A freight workspace shaped around accountable records, financial visibility, and role-aware workflows.",
      },
      navigation: [
        { id: "context", label: "Context" },
        { id: "experience", label: "Cross-section" },
        { id: "system", label: "System" },
        { id: "evidence", label: "Evidence" },
      ],
      context: {
        eyebrow: "01 / Business context",
        title:
          "The work did not begin with screens. It began with responsibility.",
        body: "Freight operations can depend on scattered spreadsheets, copied files, and manual handoffs. Sales and Accounting also need different visibility into pricing, costs, and margin-sensitive information.",
        constraints: [
          "Jobsheets and shipping notes need shared operational context.",
          "Selling, buying, and VAT-related records require explicit handling.",
          "Sales, Accounting, and Admin need distinct visibility and control.",
        ],
      },
      responsibility: {
        eyebrow: "02 / Contribution",
        title:
          "A full-stack structure across interface, backend, and relational data.",
        body: "My contribution covered the application structure, relational schema, type-safe data flows, role-aware views, and the translation of manual freight work into maintainable web workflows.",
        points: [
          "Next.js and TypeScript application structure",
          "PostgreSQL with Drizzle ORM",
          "Better Auth and role-aware behavior",
          "Structured charge and shipping workflows",
        ],
      },
      experience: {
        eyebrow: "03 / Product experience",
        title:
          "A visible action stays simple because the system carries the complexity.",
        body: "The product surface can focus on the current operational task while validation, permissions, and related records preserve context underneath. The cross-section below explains that relationship without presenting a literal production trace.",
      },
      system: {
        eyebrow: "04 / Engineering decisions",
        title: "Connected records replace disconnected form behavior.",
        body: "Jobsheets, shipping notes, charges, VAT-related rules, and export needs are presented as one accountable record path. The model is intentionally abstracted to avoid exposing private schemas or commercial data.",
        decisions: [
          {
            index: "D1",
            title: "Model the operating record",
            body: "Relational entities preserve context across jobs, shipping detail, and charges instead of repeating spreadsheet-style entry.",
          },
          {
            index: "D2",
            title: "Separate visibility by role",
            body: "Role-aware behavior gives Sales, Accounting, and Admin different levels of information and control.",
          },
          {
            index: "D3",
            title: "Keep rules explicit",
            body: "VAT-sensitive and export-oriented concerns remain visible as workflow rules rather than implied side effects.",
          },
        ],
      },
      outcomes: {
        eyebrow: "05 / What this demonstrates",
        title: "Operational responsibility, made maintainable.",
        qualifier:
          "The case demonstrates engineering capability and design intent; production metrics are not available for publication.",
        items: [
          "A model for moving coordination beyond disconnected spreadsheets.",
          "Role-based boundaries for margin-sensitive information.",
          "A relational foundation for reporting and export workflows.",
        ],
      },
      evidenceId: "freight-operational-plate",
      relatedLabel: "Continue the folio",
      relatedAction: "View the hospitality platform",
      interaction: {
        kind: "cross-section",
        title: "The operational cross-section",
        intro:
          "Inspect one freight workflow through Experience, System, and Evidence. Each lens changes the emphasis while keeping the same operating relationships in view.",
        controlLabel: "Choose a cross-section lens",
        modes: [
          {
            id: "experience",
            label: "Experience",
            kicker: "Visible action",
            title: "Create one accountable job record.",
            body: "A person works with a focused operational surface and receives clear state feedback without confronting the complete data model.",
            annotation: "Intent becomes a legible task.",
          },
          {
            id: "system",
            label: "System",
            kicker: "Operational structure",
            title: "Rules connect the job to its dependent records.",
            body: "Workflow logic relates shipping detail, selling and buying charges, VAT-sensitive handling, and downstream export readiness.",
            annotation: "The visible state is backed by connected records.",
          },
          {
            id: "evidence",
            label: "Evidence",
            kicker: "Trust boundary",
            title: "Role and source limits remain attached.",
            body: "The project record supports the responsibilities and technology shown here. Exact production rules, records, scale, and measured outcomes remain private or unavailable.",
            annotation:
              "What is documented stays separate from what is illustrated.",
          },
        ],
        layers: [
          { label: "Interface", detail: "Focused jobsheet action" },
          { label: "Workflow", detail: "Rules and handoffs" },
          { label: "Records", detail: "Relational context" },
          { label: "Trust", detail: "Roles and evidence" },
        ],
        disclaimer:
          "Conceptual model of supported relationships—not a literal production architecture or event trace.",
      },
    },
    "hospitality-platform": {
      slug: "hospitality-platform",
      cover: {
        runningLabel: "Case file 02 / Guest and operations",
        proposition: "Brand atmosphere meets reservation logic.",
        introduction:
          "A restaurant platform connecting public presentation, menu discovery, booking intent, and the staff workflows that keep those experiences operable.",
      },
      navigation: [
        { id: "context", label: "Context" },
        { id: "experience", label: "Reservation" },
        { id: "system", label: "System" },
        { id: "evidence", label: "Evidence" },
      ],
      context: {
        eyebrow: "01 / Business context",
        title:
          "A hospitality website has two audiences and one operating reality.",
        body: "Guests need a clear path through brand, menu, branch, and booking information. Staff need to manage reservations, content, branches, menus, and media without treating every update as a code change.",
        constraints: [
          "Availability differs by branch and operating condition.",
          "Holiday and blockout rules affect whether intent can become a booking.",
          "Public atmosphere and staff clarity must coexist.",
        ],
      },
      responsibility: {
        eyebrow: "02 / Contribution",
        title:
          "Public experience and operational MVC workflows, designed as one platform.",
        body: "My contribution covered backend services and MVC workflows across public and administrative areas, relational models, and management flows for bookings, branches, menus, and content.",
        points: [
          "ASP.NET Core MVC and C#",
          "PostgreSQL with Entity Framework Core",
          "Cloudinary media handling",
          "Resend booking communications",
        ],
      },
      experience: {
        eyebrow: "03 / Guest-to-staff bridge",
        title:
          "Booking intent is expressive at the surface and conditional underneath.",
        body: "The interactive reservation study shows a safe conceptual relationship: a guest expresses intent, an availability rule evaluates it, and staff receive an operational outcome. No exact algorithm or real booking data is represented.",
      },
      system: {
        eyebrow: "04 / Engineering decisions",
        title:
          "The public channel and back office share a relational foundation.",
        body: "The platform links brand pages to structured reservation, branch, content, and menu data while keeping staff-facing management distinct from the guest journey.",
        decisions: [
          {
            index: "D1",
            title: "Organize around MVC responsibilities",
            body: "Public pages and staff workflows use a shared application structure without collapsing their different interaction needs.",
          },
          {
            index: "D2",
            title: "Represent operating constraints",
            body: "Branch availability, holidays, and blockouts become explicit conditions in the reservation workflow.",
          },
          {
            index: "D3",
            title: "Decouple media from templates",
            body: "Cloudinary-backed media handling supports content operations without hardcoding every asset into static views.",
          },
        ],
      },
      outcomes: {
        eyebrow: "05 / What this demonstrates",
        title: "A guest experience built with operations in mind.",
        qualifier:
          "The case demonstrates a joined-up product approach; conversion, booking-volume, and efficiency metrics are not available.",
        items: [
          "A legible reservation path from guest intent to system response.",
          "Structured content, menu, media, and branch workflows for staff.",
          "A shared platform architecture for brand communication and daily operations.",
        ],
      },
      evidenceId: "hospitality-reservation-study",
      relatedLabel: "Continue the folio",
      relatedAction: "View the bilingual client portal",
      interaction: {
        kind: "sequence",
        visual: "hospitality",
        signalLabels: ["GUEST", "STAFF"],
        title: "Reservation, as an operating conversation",
        intro:
          "Follow a three-part model from guest intent to an operating response. It explains the relationship without reproducing a live booking rule set.",
        controlLabel: "Inspect reservation stages",
        steps: [
          {
            label: "Guest intent",
            title: "A guest chooses a branch, date, and party context.",
            body: "The public experience gathers enough intent to make the next system decision understandable.",
            signal: "REQUEST / 19:30",
          },
          {
            label: "Business rule",
            title: "Availability and blockout conditions are evaluated.",
            body: "The rule layer represents branch-specific availability, holiday, and blockout concerns within the project scope.",
            signal: "RULE / BRANCH",
          },
          {
            label: "Operational outcome",
            title: "A clear result connects the guest and staff workflow.",
            body: "The outcome can inform guest feedback and a staff-facing reservation process without exposing private customer data.",
            signal: "STATE / READY",
          },
        ],
        disclaimer:
          "Fictionalized relationship model; no real customer, branch, schedule, or reservation record is shown.",
      },
    },
    "logistics-client-portal": {
      slug: "logistics-client-portal",
      cover: {
        runningLabel: "Case file 03 / Proportional architecture",
        proposition:
          "Purposeful simplicity across language and integration boundaries.",
        introduction:
          "A bilingual logistics portal shaped around tracking, quotation, authenticated flows, and a lightweight client architecture.",
      },
      navigation: [
        { id: "context", label: "Context" },
        { id: "experience", label: "Request path" },
        { id: "system", label: "System" },
        { id: "evidence", label: "Evidence" },
      ],
      context: {
        eyebrow: "01 / Business context",
        title:
          "Self-service needed to work in two languages without unnecessary framework weight.",
        body: "Logistics customers need direct access to tracking and quotation-related flows. Vietnamese- and English-speaking visitors need the same underlying experience, including authenticated client behavior.",
        constraints: [
          "Interface states must remain clear across English and Vietnamese.",
          "Tracking, quote, and dashboard flows depend on REST integration.",
          "The frontend must remain small enough for its actual scope.",
        ],
      },
      responsibility: {
        eyebrow: "02 / Contribution",
        title:
          "Localization, API client behavior, and session-aware flows in a lightweight frontend.",
        body: "My contribution focused on client-side localization and UI flows, REST integration, JWT-based session handling, and clear multilingual routing.",
        points: [
          "HTML5, CSS3, and vanilla JavaScript",
          "JSON dictionary localization",
          "REST API integration",
          "JWT expiry and authenticated request handling",
        ],
      },
      experience: {
        eyebrow: "03 / Request-response rhythm",
        title: "The interface translates system state, not only words.",
        body: "A request moves through visible interface feedback, an abstract API boundary, and a localized result. The study uses fictional labels and never presents a fabricated production payload.",
      },
      system: {
        eyebrow: "04 / Engineering decisions",
        title: "Smaller architecture can be a deliberate product decision.",
        body: "The project uses dictionary-driven localization and direct API integration instead of adding a larger frontend framework than its documented needs required.",
        decisions: [
          {
            index: "D1",
            title: "Keep localization explicit",
            body: "A JSON dictionary makes English and Vietnamese interface copy inspectable and maintainable for this project scale.",
          },
          {
            index: "D2",
            title: "Treat API state as interface state",
            body: "Tracking, quote, and dashboard requests need legible pending, authenticated, and localized outcomes.",
          },
          {
            index: "D3",
            title: "Choose proportion over novelty",
            body: "Vanilla client architecture keeps the delivery aligned with the portal's bounded responsibilities.",
          },
        ],
      },
      outcomes: {
        eyebrow: "05 / What this demonstrates",
        title: "Focused self-service, proportionate architecture.",
        qualifier:
          "The case demonstrates frontend and integration decisions; support, usage, security, and performance outcomes are not independently measured.",
        items: [
          "Parallel English and Vietnamese tracking and quotation journeys.",
          "Legible request, authentication, and response states.",
          "A lightweight implementation matched to a bounded portal scope.",
        ],
      },
      evidenceId: "portal-localization-study",
      relatedLabel: "Return to the flagship",
      relatedAction: "View the freight operations system",
      interaction: {
        kind: "sequence",
        visual: "portal",
        signalLabels: ["EN", "VI"],
        title: "A request crossing language boundaries",
        intro:
          "Follow one fictionalized request through interface feedback, an API boundary, and a localized result.",
        controlLabel: "Inspect request stages",
        steps: [
          {
            label: "User request",
            title: "The visitor starts with a tracking or quotation intent.",
            body: "The interface accepts the task in the active language and exposes a clear next state.",
            signal: "EN / REQUEST",
          },
          {
            label: "Interface state",
            title: "Pending and authenticated behavior stays visible.",
            body: "Client logic relates the request to session awareness without presenting token storage as proof of complete security.",
            signal: "UI / PENDING",
          },
          {
            label: "API boundary",
            title:
              "A REST request carries the task across the system boundary.",
            body: "The diagram shows only a generic request-response relationship; it contains no endpoint, credential, or real payload.",
            signal: "REST / 200",
          },
          {
            label: "Localized output",
            title: "The resulting state returns in the visitor's language.",
            body: "English and Vietnamese presentation remain parallel expressions of the same underlying system response.",
            signal: "VI / KẾT QUẢ",
          },
        ],
        disclaimer:
          "Fictionalized and sanitized; no real shipment, quote, token, endpoint, or customer information is displayed.",
      },
    },
  },
  vi: {} as Record<Project["slug"], CaseStudyRecord>,
};

records.vi = {
  "freight-operations": {
    ...records.en["freight-operations"],
    cover: {
      runningLabel: "Hồ sơ 01 / Hệ thống vận hành",
      proposition: "Làm cho độ phức tạp vận hành trở nên dễ quan sát.",
      introduction:
        "Không gian vận hành vận tải được tổ chức quanh hồ sơ có trách nhiệm, quyền hiển thị tài chính và quy trình theo vai trò.",
    },
    navigation: [
      { id: "context", label: "Bối cảnh" },
      { id: "experience", label: "Mặt cắt" },
      { id: "system", label: "Hệ thống" },
      { id: "evidence", label: "Bằng chứng" },
    ],
    context: {
      eyebrow: "01 / Bối cảnh kinh doanh",
      title: "Công việc không bắt đầu từ màn hình. Nó bắt đầu từ trách nhiệm.",
      body: "Vận hành vận tải có thể phụ thuộc vào các bảng tính rời rạc, tệp sao chép và bước bàn giao thủ công. Bộ phận kinh doanh và kế toán cũng cần mức hiển thị khác nhau đối với giá bán, giá vốn và dữ liệu nhạy cảm về biên lợi nhuận.",
      constraints: [
        "Hồ sơ công việc và phiếu vận chuyển cần chung một ngữ cảnh vận hành.",
        "Giá bán, giá mua và các bản ghi liên quan đến VAT cần được xử lý rõ ràng.",
        "Kinh doanh, kế toán và quản trị cần quyền hiển thị và kiểm soát khác nhau.",
      ],
    },
    responsibility: {
      eyebrow: "02 / Phạm vi đóng góp",
      title:
        "Cấu trúc toàn diện xuyên suốt giao diện, dịch vụ phía máy chủ và dữ liệu quan hệ.",
      body: "Phần đóng góp của tôi bao gồm cấu trúc ứng dụng, lược đồ quan hệ, luồng dữ liệu an toàn kiểu, giao diện theo vai trò và việc chuyển thao tác vận tải thủ công thành quy trình web dễ bảo trì.",
      points: [
        "Cấu trúc Next.js và TypeScript",
        "PostgreSQL với Drizzle ORM",
        "Better Auth và hành vi theo vai trò",
        "Quy trình vận chuyển và chi phí có cấu trúc",
      ],
    },
    experience: {
      eyebrow: "03 / Trải nghiệm sản phẩm",
      title:
        "Một thao tác hiển thị vẫn đơn giản vì hệ thống gánh phần phức tạp.",
      body: "Bề mặt sản phẩm có thể tập trung vào tác vụ hiện tại, trong khi quy tắc kiểm tra, quyền hạn và các bản ghi liên quan giữ ngữ cảnh bên dưới. Mặt cắt sau giải thích mối quan hệ đó mà không giả là dấu vết của hệ thống thực tế.",
    },
    system: {
      eyebrow: "04 / Quyết định kỹ thuật",
      title: "Bản ghi liên kết thay thế hành vi form rời rạc.",
      body: "Hồ sơ công việc, phiếu vận chuyển, chi phí, quy tắc liên quan đến VAT và nhu cầu xuất dữ liệu được trình bày như một luồng bản ghi có trách nhiệm. Mô hình được trừu tượng hóa để không lộ lược đồ riêng tư hay dữ liệu thương mại.",
      decisions: [
        {
          index: "D1",
          title: "Mô hình hóa hồ sơ vận hành",
          body: "Các thực thể quan hệ giữ ngữ cảnh xuyên suốt công việc, chi tiết vận chuyển và chi phí thay vì lặp lại cách nhập dữ liệu kiểu bảng tính.",
        },
        {
          index: "D2",
          title: "Tách hiển thị theo vai trò",
          body: "Hành vi theo vai trò cung cấp cho kinh doanh, kế toán và quản trị các mức thông tin và kiểm soát khác nhau.",
        },
        {
          index: "D3",
          title: "Giữ quy tắc minh bạch",
          body: "Các yêu cầu về VAT và xuất dữ liệu tồn tại như quy tắc quy trình rõ ràng thay vì hệ quả ngầm.",
        },
      ],
    },
    outcomes: {
      eyebrow: "05 / Năng lực được thể hiện",
      title: "Trách nhiệm vận hành, được xây để dễ bảo trì.",
      qualifier:
        "Hồ sơ dự án thể hiện năng lực kỹ thuật và chủ đích thiết kế; chưa có số liệu từ hệ thống thực tế để công bố.",
      items: [
        "Mô hình giúp đưa việc phối hợp vận hành ra khỏi các bảng tính rời rạc.",
        "Ranh giới theo vai trò cho dữ liệu nhạy cảm về biên lợi nhuận.",
        "Nền tảng dữ liệu quan hệ cho quy trình báo cáo và xuất dữ liệu.",
      ],
    },
    evidenceId: "freight-operational-plate",
    relatedLabel: "Tiếp tục hồ sơ",
    relatedAction: "Xem nền tảng dịch vụ nhà hàng",
    interaction: {
      kind: "cross-section",
      title: "Mặt cắt vận hành",
      intro:
        "Quan sát một quy trình vận tải qua Trải nghiệm, Hệ thống và Bằng chứng. Mỗi góc nhìn đổi trọng tâm nhưng giữ nguyên các quan hệ vận hành.",
      controlLabel: "Chọn góc nhìn mặt cắt",
      modes: [
        {
          id: "experience",
          label: "Trải nghiệm",
          kicker: "Thao tác hiển thị",
          title: "Tạo một hồ sơ công việc có trách nhiệm.",
          body: "Người dùng làm việc với bề mặt vận hành tập trung và nhận phản hồi trạng thái rõ ràng mà không phải đối diện toàn bộ mô hình dữ liệu.",
          annotation: "Ý định trở thành một tác vụ dễ hiểu.",
        },
        {
          id: "system",
          label: "Hệ thống",
          kicker: "Cấu trúc vận hành",
          title: "Quy tắc kết nối công việc với các bản ghi phụ thuộc.",
          body: "Logic quy trình liên kết chi tiết vận chuyển, giá bán, giá mua, xử lý liên quan đến VAT cùng khả năng sẵn sàng để xuất dữ liệu.",
          annotation:
            "Trạng thái hiển thị được hỗ trợ bởi các bản ghi liên kết.",
        },
        {
          id: "evidence",
          label: "Bằng chứng",
          kicker: "Ranh giới tin cậy",
          title: "Giới hạn về vai trò và nguồn luôn được gắn kèm.",
          body: "Hồ sơ dự án hỗ trợ phạm vi trách nhiệm và công nghệ được trình bày. Quy tắc thực tế, bản ghi, quy mô và kết quả đo lường vẫn riêng tư hoặc chưa có.",
          annotation: "Điều đã ghi nhận được tách khỏi điều được minh họa.",
        },
      ],
      layers: [
        { label: "Giao diện", detail: "Tác vụ jobsheet tập trung" },
        { label: "Quy trình", detail: "Quy tắc và bàn giao" },
        { label: "Bản ghi", detail: "Ngữ cảnh quan hệ" },
        { label: "Tin cậy", detail: "Vai trò và bằng chứng" },
      ],
      disclaimer:
        "Mô hình khái niệm về các quan hệ có cơ sở—không phải kiến trúc thực tế hay dấu vết sự kiện theo nghĩa đen.",
    },
  },
  "hospitality-platform": {
    ...records.en["hospitality-platform"],
    cover: {
      runningLabel: "Hồ sơ 02 / Khách và vận hành",
      proposition: "Không khí thương hiệu gặp logic đặt bàn.",
      introduction:
        "Nền tảng nhà hàng kết nối phần trình bày công khai, khám phá thực đơn, ý định đặt bàn và quy trình giúp nhân viên vận hành trải nghiệm đó.",
    },
    navigation: [
      { id: "context", label: "Bối cảnh" },
      { id: "experience", label: "Đặt bàn" },
      { id: "system", label: "Hệ thống" },
      { id: "evidence", label: "Bằng chứng" },
    ],
    context: {
      eyebrow: "01 / Bối cảnh kinh doanh",
      title:
        "Website dịch vụ nhà hàng có hai nhóm người dùng và một thực tế vận hành.",
      body: "Khách cần đường đi rõ ràng qua thương hiệu, thực đơn, chi nhánh và thông tin đặt bàn. Nhân viên cần quản lý lượt đặt bàn, nội dung, chi nhánh, thực đơn và hình ảnh mà không biến mọi cập nhật thành thay đổi mã nguồn.",
      constraints: [
        "Khả năng tiếp nhận chỗ thay đổi theo chi nhánh và điều kiện vận hành.",
        "Ngày lễ và thời gian khóa ảnh hưởng đến việc ý định có thể trở thành lượt đặt bàn.",
        "Không khí ở khu vực công khai và độ rõ ràng cho nhân viên phải cùng tồn tại.",
      ],
    },
    responsibility: {
      eyebrow: "02 / Phạm vi đóng góp",
      title:
        "Trải nghiệm công khai và quy trình MVC vận hành trong cùng một nền tảng.",
      body: "Phần đóng góp của tôi bao gồm dịch vụ phía máy chủ và quy trình MVC cho khu vực công khai và quản trị, mô hình quan hệ cùng luồng quản lý đặt bàn, chi nhánh, thực đơn và nội dung.",
      points: [
        "ASP.NET Core MVC và C#",
        "PostgreSQL với Entity Framework Core",
        "Xử lý hình ảnh qua Cloudinary",
        "Gửi thông tin đặt bàn qua Resend",
      ],
    },
    experience: {
      eyebrow: "03 / Cầu nối khách và nhân viên",
      title: "Ý định đặt bàn giàu cảm xúc ở bề mặt và có điều kiện ở bên dưới.",
      body: "Nghiên cứu tương tác minh họa một quan hệ an toàn: khách đưa ra ý định, quy tắc tiếp nhận chỗ đánh giá và nhân viên nhận kết quả vận hành. Mô hình không tái hiện thuật toán chính xác hay dữ liệu đặt bàn thật.",
    },
    system: {
      eyebrow: "04 / Quyết định kỹ thuật",
      title: "Kênh công khai và khu vực quản trị dùng chung nền tảng quan hệ.",
      body: "Nền tảng kết nối trang thương hiệu với dữ liệu đặt bàn, chi nhánh, nội dung và thực đơn có cấu trúc, đồng thời giữ khu vực quản trị của nhân viên tách khỏi hành trình khách.",
      decisions: [
        {
          index: "D1",
          title: "Tổ chức theo trách nhiệm MVC",
          body: "Trang công khai và quy trình của nhân viên dùng chung cấu trúc ứng dụng nhưng không xóa nhòa nhu cầu tương tác khác nhau.",
        },
        {
          index: "D2",
          title: "Biểu diễn ràng buộc vận hành",
          body: "Khả năng tiếp nhận chỗ theo chi nhánh, ngày lễ và thời gian khóa trở thành điều kiện rõ ràng trong quy trình đặt bàn.",
        },
        {
          index: "D3",
          title: "Tách hình ảnh khỏi mẫu giao diện",
          body: "Xử lý hình ảnh qua Cloudinary hỗ trợ vận hành nội dung mà không viết cứng mọi tài nguyên vào giao diện tĩnh.",
        },
      ],
    },
    outcomes: {
      eyebrow: "05 / Năng lực được thể hiện",
      title: "Trải nghiệm cho khách, gắn với nhu cầu vận hành.",
      qualifier:
        "Hồ sơ dự án thể hiện cách tiếp cận sản phẩm thống nhất; chưa có số liệu về chuyển đổi, lượng đặt bàn hay hiệu suất để công bố.",
      items: [
        "Luồng đặt bàn rõ ràng từ ý định của khách tới phản hồi hệ thống.",
        "Quy trình có cấu trúc cho nội dung, thực đơn, hình ảnh và chi nhánh.",
        "Kiến trúc nền tảng chung cho thương hiệu và vận hành hằng ngày.",
      ],
    },
    evidenceId: "hospitality-reservation-study",
    relatedLabel: "Tiếp tục hồ sơ",
    relatedAction: "Xem cổng khách hàng song ngữ",
    interaction: {
      kind: "sequence",
      visual: "hospitality",
      signalLabels: ["KHÁCH", "NHÂN VIÊN"],
      title: "Đặt bàn như một cuộc hội thoại vận hành",
      intro:
        "Theo dõi mô hình ba phần từ ý định của khách tới phản hồi vận hành. Mô hình giải thích mối quan hệ mà không tái hiện bộ quy tắc đặt bàn thật.",
      controlLabel: "Khám phá các giai đoạn đặt bàn",
      steps: [
        {
          label: "Ý định của khách",
          title: "Khách chọn chi nhánh, ngày và bối cảnh nhóm.",
          body: "Trải nghiệm công khai thu thập đủ ý định để bước quyết định tiếp theo của hệ thống trở nên dễ hiểu.",
          signal: "YÊU CẦU / 19:30",
        },
        {
          label: "Quy tắc kinh doanh",
          title: "Khả năng tiếp nhận chỗ và điều kiện khóa được đánh giá.",
          body: "Lớp quy tắc đại diện cho khả năng tiếp nhận chỗ theo chi nhánh, ngày lễ và thời gian khóa trong phạm vi dự án.",
          signal: "QUY TẮC / CHI NHÁNH",
        },
        {
          label: "Kết quả vận hành",
          title:
            "Kết quả rõ ràng kết nối hành trình khách với quy trình của nhân viên.",
          body: "Kết quả có thể hỗ trợ phản hồi cho khách và quy trình đặt bàn của nhân viên mà không làm lộ dữ liệu riêng tư.",
          signal: "TRẠNG THÁI / SẴN SÀNG",
        },
      ],
      disclaimer:
        "Mô hình quan hệ hư cấu hóa; không hiển thị khách hàng, chi nhánh, lịch hay bản ghi đặt bàn thật.",
    },
  },
  "logistics-client-portal": {
    ...records.en["logistics-client-portal"],
    cover: {
      runningLabel: "Hồ sơ 03 / Kiến trúc tương xứng",
      proposition:
        "Sự đơn giản có chủ đích qua ranh giới ngôn ngữ và tích hợp.",
      introduction:
        "Cổng thông tin logistics song ngữ xoay quanh theo dõi, báo giá, luồng xác thực và kiến trúc giao diện gọn nhẹ.",
    },
    navigation: [
      { id: "context", label: "Bối cảnh" },
      { id: "experience", label: "Luồng yêu cầu" },
      { id: "system", label: "Hệ thống" },
      { id: "evidence", label: "Bằng chứng" },
    ],
    context: {
      eyebrow: "01 / Bối cảnh kinh doanh",
      title:
        "Tính năng tự phục vụ cần hoạt động ở hai ngôn ngữ mà không dùng framework quá mức.",
      body: "Khách hàng logistics cần truy cập trực tiếp luồng theo dõi và báo giá. Người dùng tiếng Việt và tiếng Anh cần cùng trải nghiệm nền tảng, bao gồm hành vi giao diện có xác thực.",
      constraints: [
        "Trạng thái giao diện phải rõ ở cả tiếng Anh và tiếng Việt.",
        "Theo dõi, báo giá và bảng điều khiển phụ thuộc vào tích hợp REST.",
        "Giao diện cần đủ gọn cho phạm vi thực tế.",
      ],
    },
    responsibility: {
      eyebrow: "02 / Phạm vi đóng góp",
      title:
        "Bản địa hóa, hành vi API và luồng theo phiên trong một giao diện gọn nhẹ.",
      body: "Phần đóng góp của tôi tập trung vào bản địa hóa và luồng giao diện phía trình duyệt, tích hợp REST, xử lý phiên dựa trên JWT cùng định tuyến đa ngôn ngữ rõ ràng.",
      points: [
        "HTML5, CSS3 và vanilla JavaScript",
        "Bản địa hóa bằng từ điển JSON",
        "Tích hợp REST API",
        "Kiểm tra hết hạn JWT và yêu cầu có xác thực",
      ],
    },
    experience: {
      eyebrow: "03 / Nhịp yêu cầu và phản hồi",
      title: "Giao diện dịch trạng thái hệ thống, không chỉ dịch từ ngữ.",
      body: "Một yêu cầu đi qua phản hồi giao diện, ranh giới API trừu tượng và kết quả đã được bản địa hóa. Nghiên cứu dùng nhãn hư cấu, không trình bày dữ liệu giả từ hệ thống thực tế.",
    },
    system: {
      eyebrow: "04 / Quyết định kỹ thuật",
      title: "Kiến trúc nhỏ hơn có thể là quyết định sản phẩm có chủ đích.",
      body: "Dự án dùng bản địa hóa dựa trên từ điển và tích hợp API trực tiếp thay vì thêm một framework giao diện lớn hơn nhu cầu đã ghi nhận.",
      decisions: [
        {
          index: "D1",
          title: "Giữ việc bản địa hóa minh bạch",
          body: "Từ điển JSON giúp nội dung tiếng Anh và tiếng Việt dễ kiểm tra, dễ bảo trì ở quy mô dự án này.",
        },
        {
          index: "D2",
          title: "Xem trạng thái API là trạng thái giao diện",
          body: "Yêu cầu theo dõi, báo giá và bảng điều khiển cần trạng thái đang xử lý, đã xác thực và đã bản địa hóa dễ hiểu.",
        },
        {
          index: "D3",
          title: "Chọn sự tương xứng thay vì chạy theo mới lạ",
          body: "Kiến trúc JavaScript thuần giữ giải pháp phù hợp với trách nhiệm giới hạn của cổng thông tin.",
        },
      ],
    },
    outcomes: {
      eyebrow: "05 / Năng lực được thể hiện",
      title: "Tự phục vụ tập trung, kiến trúc tương xứng.",
      qualifier:
        "Hồ sơ dự án thể hiện các quyết định về giao diện và tích hợp; kết quả về hỗ trợ, mức sử dụng, bảo mật và hiệu năng chưa được đo độc lập.",
      items: [
        "Hành trình theo dõi và báo giá song song bằng tiếng Anh và tiếng Việt.",
        "Trạng thái yêu cầu, xác thực và phản hồi dễ hiểu.",
        "Triển khai gọn nhẹ, phù hợp với phạm vi cổng thông tin có giới hạn.",
      ],
    },
    evidenceId: "portal-localization-study",
    relatedLabel: "Quay lại dự án flagship",
    relatedAction: "Xem hệ thống vận hành vận tải",
    interaction: {
      kind: "sequence",
      visual: "portal",
      signalLabels: ["EN", "VI"],
      title: "Một yêu cầu đi qua ranh giới ngôn ngữ",
      intro:
        "Theo dõi một yêu cầu hư cấu hóa đi qua phản hồi giao diện, ranh giới API và kết quả đã được bản địa hóa.",
      controlLabel: "Khám phá các giai đoạn yêu cầu",
      steps: [
        {
          label: "Yêu cầu người dùng",
          title: "Người dùng bắt đầu từ nhu cầu theo dõi hoặc báo giá.",
          body: "Giao diện tiếp nhận tác vụ bằng ngôn ngữ đang chọn và hiển thị rõ trạng thái kế tiếp.",
          signal: "VI / YÊU CẦU",
        },
        {
          label: "Trạng thái giao diện",
          title: "Trạng thái đang xử lý và hành vi xác thực luôn hiển thị rõ.",
          body: "Logic phía trình duyệt liên kết yêu cầu với trạng thái phiên mà không coi việc lưu token là bằng chứng bảo mật hoàn chỉnh.",
          signal: "UI / ĐANG XỬ LÝ",
        },
        {
          label: "Ranh giới API",
          title: "Yêu cầu REST đưa tác vụ qua ranh giới hệ thống.",
          body: "Sơ đồ chỉ thể hiện quan hệ yêu cầu và phản hồi chung; không chứa điểm cuối, thông tin xác thực hay dữ liệu tải thật.",
          signal: "REST / 200",
        },
        {
          label: "Kết quả đã bản địa hóa",
          title: "Trạng thái kết quả trở lại bằng ngôn ngữ của người dùng.",
          body: "Tiếng Anh và tiếng Việt là hai cách diễn đạt song song của cùng một phản hồi hệ thống.",
          signal: "EN / RESULT",
        },
      ],
      disclaimer:
        "Minh họa hư cấu đã làm sạch; không hiển thị lô hàng, báo giá, token, điểm cuối hay thông tin khách hàng thật.",
    },
  },
};

export function getCaseStudy(locale: Locale, slug: Project["slug"]) {
  return records[locale][slug];
}

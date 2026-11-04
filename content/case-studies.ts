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
        "Không gian freight được tổ chức quanh hồ sơ có trách nhiệm, quyền hiển thị tài chính và workflow theo vai trò.",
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
      body: "Vận hành freight có thể phụ thuộc vào spreadsheet rời rạc, file sao chép và handoff thủ công. Sales và Accounting cũng cần mức hiển thị khác nhau đối với giá bán, giá vốn và dữ liệu nhạy cảm về margin.",
      constraints: [
        "Jobsheet và shipping note cần chung một ngữ cảnh vận hành.",
        "Selling, buying và bản ghi liên quan VAT cần được xử lý rõ ràng.",
        "Sales, Accounting và Admin cần quyền hiển thị và kiểm soát khác nhau.",
      ],
    },
    responsibility: {
      eyebrow: "02 / Phạm vi đóng góp",
      title:
        "Cấu trúc full-stack xuyên suốt giao diện, backend và dữ liệu quan hệ.",
      body: "Phần đóng góp của tôi bao gồm cấu trúc ứng dụng, relational schema, luồng dữ liệu type-safe, giao diện theo vai trò và việc chuyển thao tác freight thủ công thành workflow web dễ bảo trì.",
      points: [
        "Cấu trúc Next.js và TypeScript",
        "PostgreSQL với Drizzle ORM",
        "Better Auth và hành vi theo vai trò",
        "Workflow shipping và charge có cấu trúc",
      ],
    },
    experience: {
      eyebrow: "03 / Trải nghiệm sản phẩm",
      title:
        "Một thao tác hiển thị vẫn đơn giản vì hệ thống gánh phần phức tạp.",
      body: "Bề mặt sản phẩm có thể tập trung vào tác vụ hiện tại, trong khi validation, quyền hạn và các bản ghi liên quan giữ ngữ cảnh bên dưới. Mặt cắt sau giải thích mối quan hệ đó mà không giả là production trace theo nghĩa đen.",
    },
    system: {
      eyebrow: "04 / Quyết định kỹ thuật",
      title: "Bản ghi liên kết thay thế hành vi form rời rạc.",
      body: "Jobsheet, shipping note, charge, quy tắc liên quan VAT và nhu cầu export được trình bày như một luồng bản ghi có trách nhiệm. Mô hình được trừu tượng hóa để không lộ schema riêng tư hay dữ liệu thương mại.",
      decisions: [
        {
          index: "D1",
          title: "Mô hình hóa hồ sơ vận hành",
          body: "Entity quan hệ giữ ngữ cảnh xuyên suốt job, shipping detail và charge thay vì lặp lại cách nhập dữ liệu kiểu spreadsheet.",
        },
        {
          index: "D2",
          title: "Tách hiển thị theo vai trò",
          body: "Hành vi theo vai trò cho Sales, Accounting và Admin các mức thông tin và kiểm soát khác nhau.",
        },
        {
          index: "D3",
          title: "Giữ quy tắc minh bạch",
          body: "Các mối quan tâm về VAT và export tồn tại như quy tắc workflow rõ ràng thay vì side effect ngầm.",
        },
      ],
    },
    outcomes: {
      eyebrow: "05 / Năng lực được thể hiện",
      title: "Trách nhiệm vận hành, được xây để dễ bảo trì.",
      qualifier:
        "Case study thể hiện năng lực kỹ thuật và chủ đích thiết kế; metric production chưa có để công bố.",
      items: [
        "Mô hình giúp đưa phối hợp vận hành ra khỏi các spreadsheet rời rạc.",
        "Ranh giới theo vai trò cho dữ liệu nhạy cảm về margin.",
        "Nền tảng dữ liệu quan hệ cho workflow reporting và export.",
      ],
    },
    evidenceId: "freight-operational-plate",
    relatedLabel: "Tiếp tục hồ sơ",
    relatedAction: "Xem nền tảng hospitality",
    interaction: {
      kind: "cross-section",
      title: "Mặt cắt vận hành",
      intro:
        "Quan sát một workflow freight qua Trải nghiệm, Hệ thống và Bằng chứng. Mỗi góc nhìn đổi trọng tâm nhưng giữ nguyên các quan hệ vận hành.",
      controlLabel: "Chọn góc nhìn mặt cắt",
      modes: [
        {
          id: "experience",
          label: "Trải nghiệm",
          kicker: "Thao tác hiển thị",
          title: "Tạo một hồ sơ công việc có trách nhiệm.",
          body: "Người dùng làm việc với bề mặt vận hành tập trung và nhận phản hồi trạng thái rõ ràng mà không phải đối diện toàn bộ data model.",
          annotation: "Ý định trở thành một tác vụ dễ hiểu.",
        },
        {
          id: "system",
          label: "Hệ thống",
          kicker: "Cấu trúc vận hành",
          title: "Quy tắc kết nối job với các bản ghi phụ thuộc.",
          body: "Logic workflow liên kết shipping detail, selling và buying charge, xử lý liên quan VAT cùng khả năng sẵn sàng cho export.",
          annotation:
            "Trạng thái hiển thị được hỗ trợ bởi các bản ghi liên kết.",
        },
        {
          id: "evidence",
          label: "Bằng chứng",
          kicker: "Ranh giới tin cậy",
          title: "Giới hạn về vai trò và nguồn luôn được gắn kèm.",
          body: "Hồ sơ dự án hỗ trợ phạm vi trách nhiệm và công nghệ được trình bày. Quy tắc production chính xác, bản ghi, quy mô và kết quả đo lường vẫn riêng tư hoặc chưa có.",
          annotation: "Điều đã ghi nhận được tách khỏi điều được minh họa.",
        },
      ],
      layers: [
        { label: "Giao diện", detail: "Tác vụ jobsheet tập trung" },
        { label: "Workflow", detail: "Quy tắc và handoff" },
        { label: "Bản ghi", detail: "Ngữ cảnh quan hệ" },
        { label: "Tin cậy", detail: "Vai trò và bằng chứng" },
      ],
      disclaimer:
        "Mô hình khái niệm về các quan hệ có cơ sở—không phải kiến trúc production hay event trace theo nghĩa đen.",
    },
  },
  "hospitality-platform": {
    ...records.en["hospitality-platform"],
    cover: {
      runningLabel: "Hồ sơ 02 / Khách và vận hành",
      proposition: "Không khí thương hiệu gặp logic đặt bàn.",
      introduction:
        "Nền tảng nhà hàng kết nối phần trình bày công khai, khám phá menu, ý định đặt bàn và workflow giúp staff vận hành trải nghiệm đó.",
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
        "Website hospitality có hai nhóm người dùng và một thực tế vận hành.",
      body: "Khách cần đường đi rõ ràng qua thương hiệu, menu, chi nhánh và thông tin đặt bàn. Staff cần quản lý reservation, nội dung, chi nhánh, menu và media mà không biến mọi cập nhật thành thay đổi code.",
      constraints: [
        "Availability thay đổi theo chi nhánh và điều kiện vận hành.",
        "Holiday và blockout ảnh hưởng việc ý định có thể thành booking.",
        "Không khí public và độ rõ ràng cho staff phải cùng tồn tại.",
      ],
    },
    responsibility: {
      eyebrow: "02 / Phạm vi đóng góp",
      title:
        "Trải nghiệm public và workflow MVC vận hành trong cùng một nền tảng.",
      body: "Phần đóng góp của tôi bao gồm backend service và MVC workflow cho khu vực public và admin, relational model cùng luồng quản trị booking, chi nhánh, menu và nội dung.",
      points: [
        "ASP.NET Core MVC và C#",
        "PostgreSQL với Entity Framework Core",
        "Xử lý media qua Cloudinary",
        "Giao tiếp booking qua Resend",
      ],
    },
    experience: {
      eyebrow: "03 / Cầu nối khách-staff",
      title: "Ý định đặt bàn giàu cảm xúc ở bề mặt và có điều kiện ở bên dưới.",
      body: "Nghiên cứu tương tác minh họa một quan hệ an toàn: khách đưa ra ý định, quy tắc availability đánh giá, và staff nhận kết quả vận hành. Không mô phỏng thuật toán chính xác hay dữ liệu booking thật.",
    },
    system: {
      eyebrow: "04 / Quyết định kỹ thuật",
      title: "Kênh public và back office dùng chung nền tảng quan hệ.",
      body: "Nền tảng kết nối trang thương hiệu với dữ liệu reservation, chi nhánh, nội dung và menu có cấu trúc, đồng thời giữ phần quản trị staff tách khỏi hành trình khách.",
      decisions: [
        {
          index: "D1",
          title: "Tổ chức theo trách nhiệm MVC",
          body: "Trang public và workflow staff dùng chung cấu trúc ứng dụng nhưng không xóa nhòa nhu cầu tương tác khác nhau.",
        },
        {
          index: "D2",
          title: "Biểu diễn ràng buộc vận hành",
          body: "Availability theo chi nhánh, holiday và blockout trở thành điều kiện rõ ràng trong workflow đặt bàn.",
        },
        {
          index: "D3",
          title: "Tách media khỏi template",
          body: "Xử lý media qua Cloudinary hỗ trợ vận hành nội dung mà không hardcode mọi asset vào view tĩnh.",
        },
      ],
    },
    outcomes: {
      eyebrow: "05 / Năng lực được thể hiện",
      title: "Trải nghiệm cho khách, gắn với nhu cầu vận hành.",
      qualifier:
        "Case study thể hiện cách tiếp cận sản phẩm thống nhất; chưa có metric conversion, booking hay hiệu suất để công bố.",
      items: [
        "Luồng đặt bàn rõ ràng từ ý định của khách tới phản hồi hệ thống.",
        "Workflow có cấu trúc cho nội dung, menu, media và chi nhánh.",
        "Kiến trúc nền tảng chung cho thương hiệu và vận hành hằng ngày.",
      ],
    },
    evidenceId: "hospitality-reservation-study",
    relatedLabel: "Tiếp tục hồ sơ",
    relatedAction: "Xem cổng khách hàng song ngữ",
    interaction: {
      kind: "sequence",
      visual: "hospitality",
      title: "Đặt bàn như một cuộc hội thoại vận hành",
      intro:
        "Theo dõi mô hình ba phần từ ý định của khách tới phản hồi vận hành. Mô hình giải thích quan hệ mà không tái hiện rule set booking thật.",
      controlLabel: "Khám phá các giai đoạn đặt bàn",
      steps: [
        {
          label: "Ý định của khách",
          title: "Khách chọn chi nhánh, ngày và bối cảnh nhóm.",
          body: "Trải nghiệm public thu thập đủ ý định để quyết định hệ thống tiếp theo trở nên dễ hiểu.",
          signal: "YÊU CẦU / 19:30",
        },
        {
          label: "Quy tắc kinh doanh",
          title: "Availability và điều kiện blockout được đánh giá.",
          body: "Lớp quy tắc đại diện cho availability theo chi nhánh, holiday và blockout trong phạm vi dự án.",
          signal: "QUY TẮC / CHI NHÁNH",
        },
        {
          label: "Kết quả vận hành",
          title: "Kết quả rõ ràng kết nối workflow khách và staff.",
          body: "Kết quả có thể hỗ trợ phản hồi cho khách và quy trình reservation phía staff mà không lộ dữ liệu riêng tư.",
          signal: "TRẠNG THÁI / SẴN SÀNG",
        },
      ],
      disclaimer:
        "Mô hình quan hệ hư cấu hóa; không hiển thị khách hàng, chi nhánh, lịch hay bản ghi reservation thật.",
    },
  },
  "logistics-client-portal": {
    ...records.en["logistics-client-portal"],
    cover: {
      runningLabel: "Hồ sơ 03 / Kiến trúc tương xứng",
      proposition:
        "Sự đơn giản có chủ đích qua ranh giới ngôn ngữ và tích hợp.",
      introduction:
        "Cổng logistics song ngữ xoay quanh tracking, quotation, luồng xác thực và kiến trúc client gọn nhẹ.",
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
        "Self-service cần hoạt động ở hai ngôn ngữ mà không thêm framework quá mức.",
      body: "Khách logistics cần truy cập trực tiếp luồng tracking và quotation. Người dùng tiếng Việt và tiếng Anh cần cùng trải nghiệm nền tảng, bao gồm hành vi client có xác thực.",
      constraints: [
        "Trạng thái giao diện phải rõ ở cả tiếng Anh và tiếng Việt.",
        "Tracking, quote và dashboard phụ thuộc REST integration.",
        "Frontend cần đủ gọn cho phạm vi thực tế.",
      ],
    },
    responsibility: {
      eyebrow: "02 / Phạm vi đóng góp",
      title:
        "Localization, hành vi API client và luồng theo session trong frontend gọn nhẹ.",
      body: "Phần đóng góp của tôi tập trung vào localization và UI flow phía client, REST integration, JWT-based session handling cùng routing đa ngôn ngữ rõ ràng.",
      points: [
        "HTML5, CSS3 và vanilla JavaScript",
        "Localization bằng JSON dictionary",
        "REST API integration",
        "Kiểm tra hết hạn JWT và request có xác thực",
      ],
    },
    experience: {
      eyebrow: "03 / Nhịp request-response",
      title: "Giao diện dịch trạng thái hệ thống, không chỉ dịch từ ngữ.",
      body: "Một yêu cầu đi qua phản hồi giao diện, ranh giới API trừu tượng và kết quả đã localized. Nghiên cứu dùng nhãn hư cấu, không trình bày payload production giả.",
    },
    system: {
      eyebrow: "04 / Quyết định kỹ thuật",
      title: "Kiến trúc nhỏ hơn có thể là quyết định sản phẩm có chủ đích.",
      body: "Dự án dùng localization dựa trên dictionary và API integration trực tiếp thay vì thêm framework frontend lớn hơn nhu cầu đã ghi nhận.",
      decisions: [
        {
          index: "D1",
          title: "Giữ localization minh bạch",
          body: "JSON dictionary giúp copy tiếng Anh và tiếng Việt dễ kiểm tra, dễ bảo trì ở quy mô dự án này.",
        },
        {
          index: "D2",
          title: "Xem API state là interface state",
          body: "Tracking, quote và dashboard request cần trạng thái pending, authenticated và localized dễ hiểu.",
        },
        {
          index: "D3",
          title: "Chọn sự tương xứng thay vì novelty",
          body: "Kiến trúc vanilla client giữ giải pháp phù hợp với trách nhiệm giới hạn của portal.",
        },
      ],
    },
    outcomes: {
      eyebrow: "05 / Năng lực được thể hiện",
      title: "Self-service tập trung, kiến trúc tương xứng.",
      qualifier:
        "Case study thể hiện quyết định frontend và integration; kết quả về support, usage, security và performance chưa được đo độc lập.",
      items: [
        "Hành trình tracking và quotation song song bằng tiếng Anh và tiếng Việt.",
        "Trạng thái request, xác thực và phản hồi dễ hiểu.",
        "Triển khai gọn nhẹ, phù hợp với phạm vi portal có giới hạn.",
      ],
    },
    evidenceId: "portal-localization-study",
    relatedLabel: "Quay lại dự án flagship",
    relatedAction: "Xem hệ thống vận hành freight",
    interaction: {
      kind: "sequence",
      visual: "portal",
      title: "Một yêu cầu đi qua ranh giới ngôn ngữ",
      intro:
        "Theo dõi một yêu cầu hư cấu hóa đi qua phản hồi giao diện, ranh giới API và kết quả localized.",
      controlLabel: "Khám phá các giai đoạn yêu cầu",
      steps: [
        {
          label: "Yêu cầu người dùng",
          title: "Người dùng bắt đầu từ ý định tracking hoặc quotation.",
          body: "Giao diện tiếp nhận tác vụ bằng ngôn ngữ đang chọn và hiển thị rõ trạng thái kế tiếp.",
          signal: "VI / YÊU CẦU",
        },
        {
          label: "Trạng thái giao diện",
          title: "Pending và hành vi xác thực luôn hiển thị rõ.",
          body: "Client logic liên kết yêu cầu với session awareness mà không coi token storage là bằng chứng security hoàn chỉnh.",
          signal: "UI / ĐANG XỬ LÝ",
        },
        {
          label: "Ranh giới API",
          title: "REST request đưa tác vụ qua ranh giới hệ thống.",
          body: "Sơ đồ chỉ thể hiện quan hệ request-response chung; không chứa endpoint, credential hay payload thật.",
          signal: "REST / 200",
        },
        {
          label: "Kết quả localized",
          title: "Trạng thái kết quả trở lại bằng ngôn ngữ của người dùng.",
          body: "Tiếng Anh và tiếng Việt là hai cách diễn đạt song song của cùng một phản hồi hệ thống.",
          signal: "EN / RESULT",
        },
      ],
      disclaimer:
        "Minh họa hư cấu đã làm sạch; không hiển thị shipment, quote, token, endpoint hay thông tin khách hàng thật.",
    },
  },
};

export function getCaseStudy(locale: Locale, slug: Project["slug"]) {
  return records[locale][slug];
}

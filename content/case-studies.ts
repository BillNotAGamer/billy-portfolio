import type { Locale, Project } from "@/content/portfolio";

export type EvidenceCategory =
  | "owner-validated-diagram"
  | "editorial-illustration"
  | "sanitized-demonstration";

export type EvidenceRecord = {
  category: EvidenceCategory;
  publicLabel: string;
  title: string;
  caption: string;
  alt: string;
  source: string;
  permission: "internal-planning" | "publication-safe-concept";
  redaction: "not-applicable" | "fictionalized";
};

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
  evidence: EvidenceRecord;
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
          "A source-grounded account of how records, financial visibility, and role-aware workflows were shaped into one maintainable freight workspace.",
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
        eyebrow: "02 / Documented contribution",
        title:
          "A full-stack structure across interface, backend, and relational data.",
        body: "The supplied content audit documents responsibility for the application structure, relational schema, type-safe data flows, role-aware views, and translation of manual freight work into maintainable web workflows.",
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
        eyebrow: "05 / Qualified value",
        title: "A maintainable foundation for clearer operational ownership.",
        qualifier:
          "Qualitative outcomes documented by the supplied audit; no independent metrics or production-scale claims are presented.",
        items: [
          "More structured coordination with less spreadsheet-only dependency.",
          "Clearer visibility boundaries for margin-sensitive information.",
          "A record model that can support later reporting and export needs.",
        ],
      },
      evidence: {
        category: "editorial-illustration",
        publicLabel: "Conceptual operational plate",
        title: "Action → workflow → record → trust",
        caption:
          "An authored explanation based on documented responsibilities and technology context. It is not a production screenshot, database schema, or verified event trace.",
        alt: "Layered conceptual diagram connecting a freight task to workflow rules, relational records, role visibility, and evidence boundaries.",
        source: "Content audit §§6.1 and 15.4; Phase 0 evidence register §6.A",
        permission: "publication-safe-concept",
        redaction: "not-applicable",
      },
      relatedLabel: "Continue the folio",
      relatedAction: "View the hospitality platform",
      interaction: {
        kind: "cross-section",
        title: "The operational cross-section",
        intro:
          "Inspect the same documented workflow through Experience, System, and Evidence. Each lens changes emphasis; none changes the underlying facts.",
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
            body: "The audit supports the described responsibilities and stack. Exact production rules, records, scale, and measured outcomes remain undisclosed or unverified.",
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
          "Conceptual model. The sequence and geometry explain documented relationships; they do not reproduce a confidential production architecture.",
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
        eyebrow: "02 / Documented contribution",
        title:
          "Public experience and operational MVC workflows, designed as one platform.",
        body: "The supplied audit documents backend services and MVC workflows across public and admin areas, relational models, and administrative flows for bookings, branches, menus, and content.",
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
        eyebrow: "05 / Qualified value",
        title: "A stronger digital channel with less operational friction.",
        qualifier:
          "Qualitative source language only. No conversion, booking-volume, or efficiency metric is claimed.",
        items: [
          "A clearer digital reservation path for guests.",
          "Manageable content, menu, media, and branch workflows for staff.",
          "One platform connecting brand communication with daily operations.",
        ],
      },
      evidence: {
        category: "editorial-illustration",
        publicLabel: "Conceptual reservation study",
        title: "Intent → availability → operating outcome",
        caption:
          "A fictionalized state study derived from source-documented reservation concepts. It is not a production screen or an exact booking algorithm.",
        alt: "Conceptual hospitality diagram linking a guest booking request to branch availability rules and a staff-facing outcome.",
        source: "Content audit §§6.2 and 15.4; Phase 0 evidence register §6.B",
        permission: "publication-safe-concept",
        redaction: "fictionalized",
      },
      relatedLabel: "Continue the folio",
      relatedAction: "View the bilingual client portal",
      interaction: {
        kind: "sequence",
        visual: "hospitality",
        title: "Reservation, as an operating conversation",
        intro:
          "Move through a conceptual three-part model. The example explains a relationship, not the exact rules or timing of a live system.",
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
            body: "The conceptual rule layer represents branch-specific availability, holiday, and blockout concerns documented by the source.",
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
          "Conceptual and fictionalized. No customer, branch, schedule, or production reservation record is shown.",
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
        eyebrow: "02 / Documented contribution",
        title:
          "Localization, API client behavior, and session-aware flows in a lightweight frontend.",
        body: "The source audit documents client-side localization and UI flows, REST integration, JWT-based session handling, and clean multilingual routing for the portal structure.",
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
        eyebrow: "05 / Qualified value",
        title: "Useful self-service delivered with a practical stack.",
        qualifier:
          "The source describes qualitative value. Support reduction, usage, security, and performance are not independently measured here.",
        items: [
          "Direct bilingual access to tracking and quotation-related flows.",
          "Clearer visibility into logistics status through self-service UI.",
          "A lightweight implementation matched to the portal's responsibilities.",
        ],
      },
      evidence: {
        category: "sanitized-demonstration",
        publicLabel: "Fictionalized localization study",
        title: "Request → API boundary → localized state",
        caption:
          "A sanitized conceptual demonstration of documented frontend responsibilities. Labels and states are fictional and are not a production payload or customer record.",
        alt: "Conceptual bilingual portal flow showing a user request, interface state, REST API boundary, and English or Vietnamese output.",
        source: "Content audit §§6.3 and 15.4; Phase 0 evidence register §6.C",
        permission: "publication-safe-concept",
        redaction: "fictionalized",
      },
      relatedLabel: "Return to the flagship",
      relatedAction: "View the freight operations system",
      interaction: {
        kind: "sequence",
        visual: "portal",
        title: "A request crossing language boundaries",
        intro:
          "Inspect how one conceptual request becomes interface feedback, an API interaction, and a localized result.",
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
          "Sanitized fictional demonstration. No real shipment, quote, token, endpoint, or customer information is displayed.",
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
        "Câu chuyện dựa trên nguồn tài liệu về cách hồ sơ, quyền hiển thị tài chính và workflow theo vai trò được tổ chức trong một không gian freight dễ bảo trì.",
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
      eyebrow: "02 / Đóng góp đã ghi nhận",
      title:
        "Cấu trúc full-stack xuyên suốt giao diện, backend và dữ liệu quan hệ.",
      body: "Tài liệu audit ghi nhận trách nhiệm với cấu trúc ứng dụng, relational schema, luồng dữ liệu type-safe, giao diện theo vai trò và việc chuyển thao tác freight thủ công thành workflow web dễ bảo trì.",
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
      eyebrow: "05 / Giá trị có điều kiện",
      title: "Nền tảng dễ bảo trì cho quyền sở hữu vận hành rõ ràng hơn.",
      qualifier:
        "Kết quả định tính theo tài liệu audit được cung cấp; không trình bày metric độc lập hay tuyên bố về quy mô production.",
      items: [
        "Phối hợp có cấu trúc hơn, bớt phụ thuộc hoàn toàn vào spreadsheet.",
        "Ranh giới hiển thị rõ hơn cho dữ liệu nhạy cảm về margin.",
        "Mô hình bản ghi có thể hỗ trợ reporting và export về sau.",
      ],
    },
    evidence: {
      ...records.en["freight-operations"].evidence,
      publicLabel: "Bản minh họa vận hành khái niệm",
      title: "Thao tác → workflow → bản ghi → tin cậy",
      caption:
        "Diễn giải được biên tập từ trách nhiệm và bối cảnh công nghệ đã ghi nhận. Đây không phải ảnh production, database schema hay event trace đã xác minh.",
      alt: "Sơ đồ lớp khái niệm kết nối tác vụ freight với quy tắc workflow, bản ghi quan hệ, hiển thị theo vai trò và ranh giới bằng chứng.",
    },
    relatedLabel: "Tiếp tục hồ sơ",
    relatedAction: "Xem nền tảng hospitality",
    interaction: {
      kind: "cross-section",
      title: "Mặt cắt vận hành",
      intro:
        "Quan sát cùng một workflow đã ghi nhận qua Trải nghiệm, Hệ thống và Bằng chứng. Mỗi góc nhìn đổi trọng tâm, không đổi dữ kiện.",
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
          body: "Audit hỗ trợ trách nhiệm và stack được mô tả. Quy tắc production chính xác, bản ghi, quy mô và kết quả đo lường vẫn không được công bố hoặc chưa xác minh.",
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
        "Mô hình khái niệm. Trình tự và hình học giải thích mối quan hệ đã ghi nhận; chúng không tái hiện kiến trúc production bảo mật.",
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
      eyebrow: "02 / Đóng góp đã ghi nhận",
      title:
        "Trải nghiệm public và workflow MVC vận hành trong cùng một nền tảng.",
      body: "Audit ghi nhận backend service và MVC workflow trên khu vực public và admin, relational model cùng luồng quản trị booking, chi nhánh, menu và nội dung.",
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
      eyebrow: "05 / Giá trị có điều kiện",
      title: "Kênh số mạnh hơn với ít ma sát vận hành hơn.",
      qualifier:
        "Chỉ dùng ngôn ngữ định tính từ nguồn. Không tuyên bố metric conversion, số booking hay hiệu suất.",
      items: [
        "Luồng đặt bàn số rõ hơn cho khách.",
        "Workflow nội dung, menu, media và chi nhánh dễ quản lý cho staff.",
        "Một nền tảng kết nối truyền thông thương hiệu với vận hành hằng ngày.",
      ],
    },
    evidence: {
      ...records.en["hospitality-platform"].evidence,
      publicLabel: "Nghiên cứu đặt bàn khái niệm",
      title: "Ý định → availability → kết quả vận hành",
      caption:
        "Nghiên cứu trạng thái hư cấu hóa từ khái niệm reservation có trong nguồn. Đây không phải màn hình production hay thuật toán booking chính xác.",
      alt: "Sơ đồ hospitality khái niệm kết nối yêu cầu đặt bàn của khách với quy tắc availability theo chi nhánh và kết quả phía staff.",
    },
    relatedLabel: "Tiếp tục hồ sơ",
    relatedAction: "Xem cổng khách hàng song ngữ",
    interaction: {
      kind: "sequence",
      visual: "hospitality",
      title: "Đặt bàn như một cuộc hội thoại vận hành",
      intro:
        "Đi qua mô hình ba phần mang tính khái niệm. Ví dụ giải thích quan hệ, không mô phỏng quy tắc hay timing chính xác của hệ thống thật.",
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
          body: "Lớp quy tắc khái niệm đại diện cho availability theo chi nhánh, holiday và blockout có trong nguồn.",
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
        "Khái niệm và hư cấu hóa. Không hiển thị khách hàng, chi nhánh, lịch hay bản ghi reservation production.",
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
      eyebrow: "02 / Đóng góp đã ghi nhận",
      title:
        "Localization, hành vi API client và luồng theo session trong frontend gọn nhẹ.",
      body: "Audit ghi nhận localization và UI flow phía client, REST integration, JWT-based session handling cùng routing đa ngôn ngữ sạch cho cấu trúc portal.",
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
      eyebrow: "05 / Giá trị có điều kiện",
      title: "Self-service hữu ích với một stack thực dụng.",
      qualifier:
        "Nguồn mô tả giá trị định tính. Mức giảm support, usage, security và performance không được đo độc lập tại đây.",
      items: [
        "Truy cập song ngữ trực tiếp tới luồng tracking và quotation.",
        "Hiển thị trạng thái logistics rõ hơn qua UI self-service.",
        "Triển khai gọn nhẹ, phù hợp với trách nhiệm của portal.",
      ],
    },
    evidence: {
      ...records.en["logistics-client-portal"].evidence,
      publicLabel: "Nghiên cứu localization hư cấu hóa",
      title: "Yêu cầu → ranh giới API → trạng thái localized",
      caption:
        "Minh họa khái niệm đã làm sạch về trách nhiệm frontend có trong nguồn. Nhãn và trạng thái là hư cấu, không phải payload production hay bản ghi khách hàng.",
      alt: "Luồng portal song ngữ khái niệm cho thấy yêu cầu người dùng, trạng thái giao diện, ranh giới REST API và kết quả tiếng Anh hoặc tiếng Việt.",
    },
    relatedLabel: "Quay lại dự án flagship",
    relatedAction: "Xem hệ thống vận hành freight",
    interaction: {
      kind: "sequence",
      visual: "portal",
      title: "Một yêu cầu đi qua ranh giới ngôn ngữ",
      intro:
        "Quan sát một yêu cầu khái niệm trở thành phản hồi giao diện, tương tác API và kết quả localized.",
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
        "Minh họa hư cấu đã làm sạch. Không hiển thị shipment, quote, token, endpoint hay thông tin khách hàng thật.",
    },
  },
};

export function getCaseStudy(locale: Locale, slug: Project["slug"]) {
  return records[locale][slug];
}

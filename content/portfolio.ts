export const locales = ["en", "vi"] as const;
export type Locale = (typeof locales)[number];

export type EvidenceStatus =
  "documented" | "editorial" | "illustration" | "approval-pending";

export type Project = {
  slug:
    "freight-operations" | "hospitality-platform" | "logistics-client-portal";
  index: string;
  title: string;
  category: string;
  summary: string;
  scope: string;
  technologies: string[];
  highlights: string[];
  evidence: EvidenceStatus;
  flagship?: boolean;
};

export type PortfolioContent = {
  meta: { title: string; description: string };
  nav: { work: string; approach: string; contact: string; menu: string };
  hero: {
    eyebrow: string;
    title: string;
    statement: string;
    body: string;
    viewWork: string;
    contact: string;
    proposal: string;
  };
  work: {
    eyebrow: string;
    title: string;
    intro: string;
    viewProject: string;
    allWork: string;
  };
  proof: {
    eyebrow: string;
    title: string;
    intro: string;
    modeLabel: string;
    modes: {
      experience: {
        label: string;
        kicker: string;
        title: string;
        body: string;
      };
      system: { label: string; kicker: string; title: string; body: string };
      evidence: { label: string; kicker: string; title: string; body: string };
    };
    fieldLabel: string;
    layers: {
      interface: { label: string; detail: string };
      workflow: { label: string; detail: string };
      data: { label: string; detail: string };
      trust: { label: string; detail: string };
    };
    fieldCaption: string;
  };
  perspective: {
    eyebrow: string;
    title: string;
    body: string;
    principles: Array<{ number: string; title: string; body: string }>;
  };
  contact: {
    eyebrow: string;
    title: string;
    body: string;
    email: string;
    sourceNote: string;
  };
  footer: { note: string; backTop: string };
  workIndex: { eyebrow: string; title: string; intro: string };
  caseStudy: {
    back: string;
    documented: string;
    approvalPending: string;
    challenge: string;
    responsibility: string;
    technology: string;
    workflowTitle: string;
    workflowIntro: string;
    illustrative: string;
    steps: Array<{ label: string; title: string; body: string }>;
    nextTitle: string;
    nextBody: string;
    contact: string;
  };
};

const projects: Record<Locale, Project[]> = {
  en: [
    {
      slug: "freight-operations",
      index: "01",
      title: "Freight Operations Platform",
      category: "Internal logistics system",
      summary:
        "A full-stack operational workspace that connects freight records, financial charges, role-aware visibility, and reporting-ready data.",
      scope: "Product interface · workflow engineering · relational data",
      technologies: [
        "Next.js",
        "TypeScript",
        "PostgreSQL",
        "Drizzle ORM",
        "Better Auth",
      ],
      highlights: [
        "Sales, Accounting, and Admin access separation",
        "Structured jobsheet and charge workflows",
        "VAT-sensitive rules and export-ready records",
      ],
      evidence: "approval-pending",
      flagship: true,
    },
    {
      slug: "hospitality-platform",
      index: "02",
      title: "Hospitality Brand & Reservation Platform",
      category: "Public experience + back office",
      summary:
        "A restaurant platform joining brand presentation, menu discovery, reservation logic, and staff-facing administration.",
      scope: "Customer journey · reservation logic · content operations",
      technologies: [
        "ASP.NET Core MVC",
        "C#",
        "PostgreSQL",
        "Entity Framework Core",
        "Cloudinary",
        "Resend",
      ],
      highlights: [
        "Branch availability and blockout rules",
        "Media and menu administration",
        "Booking communication workflows",
      ],
      evidence: "approval-pending",
    },
    {
      slug: "logistics-client-portal",
      index: "03",
      title: "Bilingual Logistics Client Portal",
      category: "Lightweight customer portal",
      summary:
        "A bilingual self-service surface for tracking, quotation estimation, and authentication-aware customer flows.",
      scope: "Bilingual UX · REST integration · lightweight frontend",
      technologies: [
        "HTML5",
        "CSS3",
        "JavaScript",
        "REST APIs",
        "JWT",
        "JSON i18n",
      ],
      highlights: [
        "English and Vietnamese interface",
        "Tracking and quotation journeys",
        "Authentication-aware client behavior",
      ],
      evidence: "approval-pending",
    },
  ],
  vi: [
    {
      slug: "freight-operations",
      index: "01",
      title: "Nền tảng Vận hành Vận tải",
      category: "Hệ thống logistics nội bộ",
      summary:
        "Không gian vận hành toàn diện kết nối hồ sơ vận tải, chi phí tài chính, quyền hiển thị theo vai trò và dữ liệu sẵn sàng cho báo cáo.",
      scope: "Giao diện sản phẩm · quy trình vận hành · dữ liệu quan hệ",
      technologies: [
        "Next.js",
        "TypeScript",
        "PostgreSQL",
        "Drizzle ORM",
        "Better Auth",
      ],
      highlights: [
        "Phân tách quyền kinh doanh, kế toán và quản trị",
        "Quy trình hồ sơ công việc và chi phí có cấu trúc",
        "Quy tắc VAT và hồ sơ sẵn sàng để xuất dữ liệu",
      ],
      evidence: "approval-pending",
      flagship: true,
    },
    {
      slug: "hospitality-platform",
      index: "02",
      title: "Nền tảng Thương hiệu & Đặt bàn",
      category: "Trải nghiệm công khai + khu vực quản trị",
      summary:
        "Nền tảng nhà hàng kết nối trình bày thương hiệu, khám phá thực đơn, logic đặt bàn và công cụ quản trị cho nhân viên.",
      scope: "Hành trình khách hàng · logic đặt bàn · vận hành nội dung",
      technologies: [
        "ASP.NET Core MVC",
        "C#",
        "PostgreSQL",
        "Entity Framework Core",
        "Cloudinary",
        "Resend",
      ],
      highlights: [
        "Khả năng tiếp nhận và thời gian khóa theo chi nhánh",
        "Quản trị hình ảnh và thực đơn",
        "Quy trình thông báo đặt bàn",
      ],
      evidence: "approval-pending",
    },
    {
      slug: "logistics-client-portal",
      index: "03",
      title: "Cổng Khách hàng Logistics Song ngữ",
      category: "Cổng tự phục vụ gọn nhẹ",
      summary:
        "Giao diện tự phục vụ song ngữ cho tra cứu vận đơn, ước tính báo giá và luồng khách hàng có nhận biết trạng thái đăng nhập.",
      scope: "UX song ngữ · tích hợp REST · giao diện gọn nhẹ",
      technologies: [
        "HTML5",
        "CSS3",
        "JavaScript",
        "REST APIs",
        "JWT",
        "JSON i18n",
      ],
      highlights: [
        "Giao diện tiếng Anh và tiếng Việt",
        "Hành trình theo dõi và báo giá",
        "Hành vi giao diện theo trạng thái xác thực",
      ],
      evidence: "approval-pending",
    },
  ],
};

const content: Record<Locale, PortfolioContent> = {
  en: {
    meta: {
      title: "Billy Tran — Independent Developer / Technical Consultant",
      description:
        "Billy Tran designs and engineers digital systems where interface clarity and operational logic work as one.",
    },
    nav: {
      work: "Work",
      approach: "Approach",
      contact: "Contact",
      menu: "Navigation",
    },
    hero: {
      eyebrow: "Independent Developer / Technical Consultant",
      title: "Billy Tran",
      statement: "Distinctive interfaces. Dependable systems.",
      body: "I design and build digital products that pair expressive interfaces with the workflows, data, and business rules behind them.",
      viewWork: "Explore selected work",
      contact: "Start a conversation",
      proposal: "Creative frontend · business systems",
    },
    work: {
      eyebrow: "Selected work / 01—03",
      title: "Systems shown through the decisions that hold them together.",
      intro:
        "Three projects across logistics and hospitality show how I turn operational constraints into clear product experiences.",
      viewProject: "Read the system",
      allWork: "View work index",
    },
    proof: {
      eyebrow: "Proof mode / live lens",
      title: "One body of work. Three ways to interrogate it.",
      intro:
        "Change the emphasis without changing the truth: the interface, its operating system, and the evidence behind the claims remain connected.",
      modeLabel: "Choose a proof mode",
      modes: {
        experience: {
          label: "Experience",
          kicker: "Human surface",
          title: "Clarity at the point of action.",
          body: "Flows are shaped around what a person needs to understand, decide, and complete—without exposing the complexity underneath.",
        },
        system: {
          label: "System",
          kicker: "Operational structure",
          title: "Logic behind every visible state.",
          body: "Roles, relational data, validation, and workflow rules turn isolated screens into a maintainable product system.",
        },
        evidence: {
          label: "Evidence",
          kicker: "Trust boundary",
          title: "Claims carry their provenance.",
          body: "Each claim stays connected to what can be shown, while conceptual diagrams remain clearly separate from real product evidence.",
        },
      },
      fieldLabel: "Inspect a system layer",
      layers: {
        interface: {
          label: "Interface",
          detail: "Decisions and feedback visible to the user.",
        },
        workflow: {
          label: "Workflow",
          detail: "States, handoffs, and rules that move work forward.",
        },
        data: {
          label: "Data",
          detail: "Relational records that preserve operational context.",
        },
        trust: {
          label: "Trust",
          detail: "Roles, permissions, and evidence boundaries.",
        },
      },
      fieldCaption:
        "Conceptual spatial model—an authored explanation, not a production architecture diagram.",
    },
    perspective: {
      eyebrow: "Engineering perspective",
      title:
        "The interface is only credible when the workflow beneath it is coherent.",
      body: "My work connects customer-facing precision with the less visible decisions that make a business system dependable.",
      principles: [
        {
          number: "01",
          title: "Begin with responsibility",
          body: "Map who acts, what they can see, and where ownership changes.",
        },
        {
          number: "02",
          title: "Model the real record",
          body: "Give operational data a structure that survives beyond a single screen.",
        },
        {
          number: "03",
          title: "Make states legible",
          body: "Use interaction and feedback to reveal consequence, progress, and exception.",
        },
        {
          number: "04",
          title: "Keep proof attached",
          body: "Separate demonstrated work from illustration and claims that still need approval.",
        },
      ],
    },
    contact: {
      eyebrow: "Open channel / direct",
      title:
        "Planning a product where clarity and operational depth both matter?",
      body: "I work with clients and teams on creative web experiences, workflow-heavy products, and the engineering decisions that make them dependable.",
      email: "Email Billy",
      sourceNote: "Direct contact by email, GitHub, or LinkedIn.",
    },
    footer: {
      note: "Designed and engineered as a bilingual editorial system.",
      backTop: "Back to top",
    },
    workIndex: {
      eyebrow: "Work index / selected systems",
      title: "Three systems. Three different kinds of product judgment.",
      intro:
        "Explore the interface, workflow, and engineering choices behind selected logistics and hospitality work.",
    },
    caseStudy: {
      back: "Back to work",
      documented: "About this case study",
      approvalPending: "Client identity and media approval pending",
      challenge: "Operational challenge",
      responsibility: "Scope of contribution",
      technology: "Technology context",
      workflowTitle: "A workflow, traced through consequence.",
      workflowIntro:
        "A representative model connecting record creation, operational detail, finance, access, and reporting readiness.",
      illustrative:
        "Illustrative system model; sequence requires owner validation.",
      steps: [
        {
          label: "Stage 01",
          title: "Job record",
          body: "A structured operational record establishes shared context for the work.",
        },
        {
          label: "Stage 02",
          title: "Shipping details",
          body: "Shipping notes and related details keep the operational handoff explicit.",
        },
        {
          label: "Stage 03",
          title: "Charge records",
          body: "Selling, buying, and VAT-sensitive values are handled as governed records.",
        },
        {
          label: "Stage 04",
          title: "Role visibility",
          body: "Sales, Accounting, and Admin receive distinct levels of visibility and control.",
        },
        {
          label: "Stage 05",
          title: "Reporting readiness",
          body: "Consistent records support downstream review and export without reshaping the model.",
        },
      ],
      nextTitle: "Need a system that makes operational responsibility visible?",
      nextBody:
        "I can help shape the interface, workflow, and technical foundation as one product conversation.",
      contact: "Discuss a similar project",
    },
  },
  vi: {
    meta: {
      title: "Billy Tran — Lập trình viên độc lập / Tư vấn kỹ thuật",
      description:
        "Billy Tran thiết kế và xây dựng hệ thống số nơi giao diện rõ ràng và logic vận hành hoạt động như một thể thống nhất.",
    },
    nav: {
      work: "Dự án",
      approach: "Phương pháp",
      contact: "Liên hệ",
      menu: "Điều hướng",
    },
    hero: {
      eyebrow: "Lập trình viên độc lập / Tư vấn kỹ thuật",
      title: "Billy Tran",
      statement: "Giao diện có bản sắc. Hệ thống đáng tin cậy.",
      body: "Tôi thiết kế và xây dựng sản phẩm số kết hợp giao diện giàu biểu đạt với quy trình, dữ liệu và quy tắc kinh doanh phía sau.",
      viewWork: "Khám phá dự án chọn lọc",
      contact: "Bắt đầu trao đổi",
      proposal: "Giao diện sáng tạo · hệ thống doanh nghiệp",
    },
    work: {
      eyebrow: "Dự án chọn lọc / 01—03",
      title: "Hệ thống được kể qua những quyết định gắn kết chúng.",
      intro:
        "Ba dự án logistics và dịch vụ nhà hàng cho thấy cách tôi chuyển ràng buộc vận hành thành trải nghiệm sản phẩm rõ ràng.",
      viewProject: "Đọc câu chuyện hệ thống",
      allWork: "Xem danh mục dự án",
    },
    proof: {
      eyebrow: "Proof mode / góc nhìn trực tiếp",
      title: "Một hệ công việc. Ba cách để kiểm chứng.",
      intro:
        "Thay đổi trọng tâm mà không thay đổi sự thật: giao diện, hệ thống vận hành và bằng chứng cho từng nhận định luôn được kết nối.",
      modeLabel: "Chọn chế độ kiểm chứng",
      modes: {
        experience: {
          label: "Trải nghiệm",
          kicker: "Bề mặt con người",
          title: "Rõ ràng tại đúng thời điểm hành động.",
          body: "Luồng sử dụng xoay quanh điều một người cần hiểu, quyết định và hoàn tất—mà không phơi bày toàn bộ độ phức tạp bên dưới.",
        },
        system: {
          label: "Hệ thống",
          kicker: "Cấu trúc vận hành",
          title: "Logic đứng sau từng trạng thái hiển thị.",
          body: "Vai trò, dữ liệu quan hệ, quy tắc kiểm tra và quy trình biến các màn hình rời rạc thành một hệ sản phẩm có thể bảo trì.",
        },
        evidence: {
          label: "Bằng chứng",
          kicker: "Ranh giới tin cậy",
          title: "Mỗi nhận định đều gắn với nguồn gốc.",
          body: "Mỗi nhận định luôn gắn với điều có thể chứng minh, còn sơ đồ khái niệm được tách rõ khỏi bằng chứng sản phẩm thật.",
        },
      },
      fieldLabel: "Khám phá một lớp hệ thống",
      layers: {
        interface: {
          label: "Giao diện",
          detail: "Quyết định và phản hồi người dùng nhìn thấy.",
        },
        workflow: {
          label: "Quy trình",
          detail: "Trạng thái, bàn giao và quy tắc đưa công việc tiến lên.",
        },
        data: {
          label: "Dữ liệu",
          detail: "Bản ghi quan hệ lưu giữ ngữ cảnh vận hành.",
        },
        trust: {
          label: "Tin cậy",
          detail: "Vai trò, quyền hạn và ranh giới bằng chứng.",
        },
      },
      fieldCaption:
        "Mô hình không gian mang tính khái niệm—không phải sơ đồ kiến trúc thực tế.",
    },
    perspective: {
      eyebrow: "Góc nhìn kỹ thuật",
      title: "Giao diện chỉ đáng tin khi quy trình bên dưới thật sự mạch lạc.",
      body: "Công việc của tôi kết nối độ chính xác ở phía người dùng với những quyết định ít hiển hiện hơn giúp hệ thống doanh nghiệp vận hành đáng tin cậy.",
      principles: [
        {
          number: "01",
          title: "Bắt đầu từ trách nhiệm",
          body: "Xác định ai thao tác, họ được xem gì và quyền sở hữu chuyển giao ở đâu.",
        },
        {
          number: "02",
          title: "Mô hình hóa bản ghi thật",
          body: "Tạo cấu trúc dữ liệu vận hành có giá trị vượt ra ngoài một màn hình.",
        },
        {
          number: "03",
          title: "Làm trạng thái dễ hiểu",
          body: "Dùng tương tác và phản hồi để thể hiện hệ quả, tiến độ và ngoại lệ.",
        },
        {
          number: "04",
          title: "Giữ bằng chứng đi cùng",
          body: "Tách năng lực đã thể hiện khỏi minh họa và nhận định vẫn cần phê duyệt.",
        },
      ],
    },
    contact: {
      eyebrow: "Kênh mở / trực tiếp",
      title:
        "Bạn đang xây một sản phẩm cần cả độ rõ ràng lẫn chiều sâu vận hành?",
      body: "Tôi đồng hành cùng khách hàng và đội ngũ trong trải nghiệm web sáng tạo, sản phẩm có nhiều quy trình và những quyết định kỹ thuật giúp hệ thống vận hành đáng tin cậy.",
      email: "Gửi email cho Billy",
      sourceNote: "Liên hệ trực tiếp qua email, GitHub hoặc LinkedIn.",
    },
    footer: {
      note: "Được thiết kế và xây dựng như một hệ biên tập song ngữ.",
      backTop: "Về đầu trang",
    },
    workIndex: {
      eyebrow: "Danh mục dự án / hệ thống chọn lọc",
      title: "Ba hệ thống. Ba cách đưa ra quyết định sản phẩm.",
      intro:
        "Khám phá giao diện, quy trình và lựa chọn kỹ thuật phía sau các dự án logistics và dịch vụ nhà hàng chọn lọc.",
    },
    caseStudy: {
      back: "Quay lại dự án",
      documented: "Về hồ sơ dự án này",
      approvalPending: "Đang chờ duyệt danh tính và hình ảnh khách hàng",
      challenge: "Thách thức vận hành",
      responsibility: "Phạm vi đóng góp",
      technology: "Bối cảnh công nghệ",
      workflowTitle: "Một quy trình được lần theo từng hệ quả.",
      workflowIntro:
        "Mô hình đại diện kết nối việc tạo bản ghi, chi tiết vận hành, tài chính, quyền truy cập và sự sẵn sàng cho báo cáo.",
      illustrative:
        "Mô hình hệ thống minh họa; trình tự cần được chủ sở hữu xác nhận.",
      steps: [
        {
          label: "Chặng 01",
          title: "Bản ghi công việc",
          body: "Một bản ghi vận hành có cấu trúc tạo ngữ cảnh chung cho công việc.",
        },
        {
          label: "Chặng 02",
          title: "Chi tiết vận chuyển",
          body: "Phiếu vận chuyển và chi tiết liên quan giúp việc bàn giao vận hành luôn rõ ràng.",
        },
        {
          label: "Chặng 03",
          title: "Bản ghi chi phí",
          body: "Giá bán, giá mua và dữ liệu nhạy cảm với VAT được quản lý như các bản ghi có quy tắc.",
        },
        {
          label: "Chặng 04",
          title: "Hiển thị theo vai trò",
          body: "Kinh doanh, kế toán và quản trị có mức hiển thị và kiểm soát khác nhau.",
        },
        {
          label: "Chặng 05",
          title: "Sẵn sàng báo cáo",
          body: "Bản ghi nhất quán hỗ trợ rà soát và xuất dữ liệu mà không phải tái cấu trúc mô hình.",
        },
      ],
      nextTitle: "Bạn cần một hệ thống làm rõ trách nhiệm vận hành?",
      nextBody:
        "Tôi có thể cùng định hình giao diện, quy trình và nền tảng kỹ thuật trong một cuộc trao đổi sản phẩm thống nhất.",
      contact: "Trao đổi về dự án tương tự",
    },
  },
};

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function getContent(locale: Locale): PortfolioContent {
  return content[locale];
}

export function getProjects(locale: Locale): Project[] {
  return projects[locale];
}

export function getProject(locale: Locale, slug: string): Project | undefined {
  return projects[locale].find((project) => project.slug === slug);
}

export const publicContact = {
  email: "tranbao64416@gmail.com",
  github: "https://github.com/BillNotAGamer",
  linkedin: "https://www.linkedin.com/in/b%E1%BA%A3o-tr%E1%BA%A7n-2171a5260",
} as const;

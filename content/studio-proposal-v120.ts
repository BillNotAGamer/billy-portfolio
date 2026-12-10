import type { Locale, StudioPayload } from "../lib/cms/payloads";

/**
 * CURATOR-02 proposed bilingual commercial content (EN & VI) for Owner review.
 *
 * - Preserves the original v1.1.0 bootstrap baseline in `content/studio.ts` untouched.
 * - Never overwrites Owner-edited drafts and never publishes automatically.
 * - Replaces developer/internal-CMS process phrasing (especially on the Evidence Wall)
 *   with calm, client-oriented, first-person independent-consultant wording while
 *   keeping every factual disclosure strictly truthful.
 */
export type StudioProposalPatch = {
  meta: StudioPayload["text"]["meta"];
  invitation: Pick<
    StudioPayload["text"]["invitation"],
    "positioning" | "narrative"
  >;
  solutions: Pick<
    StudioPayload["text"]["solutions"],
    "title" | "intro" | "note" | "noPublishedLink"
  >;
  evidence: Pick<
    StudioPayload["text"]["evidence"],
    | "title"
    | "intro"
    | "publishedWorksHeading"
    | "approvalPendingLabel"
    | "documentedLabel"
    | "conceptualVisualNote"
    | "emptyState"
    | "unavailableState"
  > & {
    billyEntry: Pick<
      StudioPayload["text"]["evidence"]["billyEntry"],
      "category" | "summary" | "highlights" | "badge"
    >;
  };
  method: Pick<
    StudioPayload["text"]["method"],
    "title" | "intro" | "aiDisciplineTitle" | "aiDisciplineBody"
  > & {
    engagements: Pick<
      StudioPayload["text"]["method"]["engagements"],
      "intro" | "commercialNote"
    >;
  };
  conversation: Pick<StudioPayload["text"]["conversation"], "intro"> & {
    composer: Pick<
      StudioPayload["text"]["conversation"]["composer"],
      "intro" | "disclosure"
    >;
  };
};

export const STUDIO_PROPOSAL_V120: Record<Locale, StudioProposalPatch> = {
  en: {
    meta: {
      title: "The Private Studio — Work With Billy Tran",
      description:
        "Independent Developer & Technical Consultant. I partner directly with founders and business leaders to turn complex requirements into dependable, distinctive digital products.",
      ogAlt:
        "BILLY — The Private Studio: architectural consultation space bathed in warm afternoon light.",
    },
    invitation: {
      positioning:
        "I work directly with founders and business leaders to turn complex requirements into dependable, distinctive digital products.",
      narrative:
        "The Museum holds what I have built. This Private Studio is where we explore what we can build together — combining product strategy, software architecture, editorial interface design, and production engineering under one clear point of responsibility.",
    },
    solutions: {
      title:
        "Five ways I help businesses turn ambitious goals into dependable software.",
      intro:
        "Strong design earns attention; disciplined engineering sustains trust. Every engagement starts from the concrete commercial or operational problem your software needs to solve — never from a generic template.",
      note: "I take on a focused number of engagements across five practice areas. Published case studies are linked directly under each capability; where a practice area does not yet have a public client record, I walk through relevant architecture and approach directly in conversation.",
      noPublishedLink:
        "Available for direct advisory and implementation; architectural approach discussed in consultation.",
    },
    evidence: {
      title: "Capability demonstrated through real-world work.",
      intro:
        "Explore the products I have built to address challenges in digital branding, business operations, and software development.",
      publishedWorksHeading: "Selected case studies",
      approvalPendingLabel: "Anonymized case study",
      documentedLabel: "Published case study",
      conceptualVisualNote:
        "Presented as an anonymized case study with conceptual system illustrations to respect client confidentiality.",
      billyEntry: {
        category: "Live Architectural & Engineering Flagship",
        summary:
          "My own bilingual digital flagship: real-time architectural 3D spaces crafted from Blender, editorial case studies with accessible fallbacks, and a private publishing workspace engineered for clarity, security, and long-term control.",
        highlights: [
          "Real-time 3D architectural spaces paired with complete non-WebGL and no-JavaScript reading paths",
          "Private bilingual editorial workspace with controlled publishing, auditability, and media governance",
          "Designed and engineered end-to-end for clear performance budgets and strict security boundaries",
        ],
        badge: "Live interactive work",
      },
      emptyState: {
        title: "Case study portfolio is being curated.",
        body: "Individual client case studies are not currently displayed here. You can explore BILLY directly above, or start a conversation to review relevant architectural work for your needs.",
      },
      unavailableState: {
        title: "Case studies are momentarily unavailable.",
        body: "Published case study entries could not be loaded just now. Every solution area, collaboration model, and direct contact option below remains fully available.",
      },
    },
    method: {
      title: "Disciplined from first conversation to production handoff.",
      intro:
        "Complexity should earn its place. Every engagement moves through five transparent stages so commercial goals, user clarity, and technical maintainability stay aligned from day one.",
      aiDisciplineTitle: "AI-assisted velocity, human architectural ownership",
      aiDisciplineBody:
        "I use modern AI tools selectively to accelerate exploration, scaffolding, and repetitive verification — never as a substitute for architectural judgment, security review, or line-by-line engineering accountability. Speed only matters when the finished system remains clear, dependable, and straightforward to evolve.",
      engagements: {
        intro:
          "Every product carries its own technical complexity, operational constraints, and team context. Rather than offering fixed packages or arbitrary timelines, I establish scope, structure, and investment openly during discovery.",
        commercialNote:
          "Scope, milestones, and budget are defined clearly together once your goals and technical context are understood.",
      },
    },
    conversation: {
      intro:
        "Whether you are planning a flagship web product, replacing fragile operational workflows, or making a pivotal architecture decision, start with a short note. No formal brief or RFP is required.",
      composer: {
        intro:
          "Select a focus area and add a few lines of context to prepare a clean email draft directly in your own mail client.",
        disclosure:
          'This Studio keeps inquiries private and never stores form entries on a server. Selecting "Open email draft" prepares a message in your email application so you can review and send it directly to Billy Tran.',
      },
    },
  },
  vi: {
    meta: {
      title: "Không Gian Studio Riêng — Hợp Tác Cùng Billy Tran",
      description:
        "Lập trình viên độc lập & Tư vấn kỹ thuật. Tôi đồng hành trực tiếp cùng nhà sáng lập và lãnh đạo doanh nghiệp để chuyển hóa các bài toán phức tạp thành sản phẩm số sắc nét và bền vững.",
      ogAlt:
        "BILLY — Không Gian Studio Riêng: không gian tư vấn kiến trúc trong ánh nắng cuối chiều.",
    },
    invitation: {
      positioning:
        "Tôi đồng hành trực tiếp cùng nhà sáng lập và lãnh đạo doanh nghiệp để chuyển hóa các bài toán phức tạp thành sản phẩm số sắc nét và bền vững.",
      narrative:
        "Bảo tàng lưu giữ những công trình tôi đã hoàn thiện. Không gian Studio này là nơi chúng ta cùng bàn về điều sẽ kiến tạo tiếp theo — kết nối chiến lược sản phẩm, kiến trúc phần mềm, thiết kế giao diện có bản sắc và kỹ thuật triển khai dưới một đầu mối trách nhiệm duy nhất.",
    },
    solutions: {
      title:
        "Năm hướng đồng hành giúp doanh nghiệp biến mục tiêu thành sản phẩm số đáng tin cậy.",
      intro:
        "Thiết kế sắc sảo tạo ấn tượng đầu tiên; kỹ thuật kỷ luật tạo dựng niềm tin dài lâu. Mỗi dự án đều bắt đầu từ bài toán kinh doanh hoặc vận hành thực tế cần giải quyết — không bao giờ từ một khuôn mẫu có sẵn.",
      note: "Tôi tiếp nhận chọn lọc dự án trên năm nhóm năng lực dưới đây. Các hồ sơ dự án công khai được gắn trực tiếp theo từng nhóm giải pháp; với những lĩnh vực chưa có hồ sơ công bố, chúng ta sẽ trao đổi trực tiếp qua kiến trúc và phương án triển khai phù hợp.",
      noPublishedLink:
        "Sẵn sàng tư vấn và triển khai trực tiếp; phương án kiến trúc được trao đổi cụ thể trong buổi làm việc.",
    },
    evidence: {
      title: "Năng lực được chứng minh bằng những công trình thực tế.",
      intro:
        "Khám phá những sản phẩm tôi đã kiến tạo để giải quyết các bài toán thương hiệu, vận hành và phát triển phần mềm.",
      publishedWorksHeading: "Các hồ sơ dự án chọn lọc",
      approvalPendingLabel: "Hồ sơ dự án ẩn danh",
      documentedLabel: "Hồ sơ dự án công khai",
      conceptualVisualNote:
        "Trình bày dưới dạng hồ sơ ẩn danh kèm sơ đồ kiến trúc minh họa nhằm tôn trọng bảo mật thông tin khách hàng.",
      billyEntry: {
        category: "Công trình kiến trúc & kỹ thuật trực tiếp",
        summary:
          "Nền tảng số song ngữ do tôi trực tiếp kiến trúc và xây dựng: kết hợp không gian 3D thời gian thực từ Blender, hệ hồ sơ dự án biên tập mượt mà trên mọi thiết bị và khu vực quản trị xuất bản riêng đề cao tốc độ, bảo mật và quyền làm chủ lâu dài.",
        highlights: [
          "Không gian kiến trúc 3D thời gian thực song hành cùng trải nghiệm đọc trọn vẹn không cần WebGL hay JavaScript",
          "Hệ biên tập và xuất bản song ngữ riêng với quy trình kiểm soát chặt chẽ, minh bạch và nhất quán",
          "Thiết kế và lập trình trọn gói theo ngân sách hiệu năng rõ ràng cùng ranh giới bảo mật nghiêm ngặt",
        ],
        badge: "Sản phẩm vận hành trực tiếp",
      },
      emptyState: {
        title: "Danh mục hồ sơ dự án đang được tuyển chọn.",
        body: "Hiện chưa có hồ sơ dự án riêng lẻ nào được hiển thị tại đây. Bạn có thể khám phá trực tiếp công trình BILLY ở trên hoặc trao đổi trực tiếp để xem các phương án kiến trúc phù hợp.",
      },
      unavailableState: {
        title: "Danh mục dự án tạm thời chưa thể tải.",
        body: "Các hồ sơ dự án hiện chưa kết nối được vào lúc này. Toàn bộ nội dung giải pháp, phương pháp hợp tác và kênh liên hệ trực tiếp bên dưới vẫn hoạt động đầy đủ.",
      },
    },
    method: {
      title: "Kỷ luật từ cuộc trao đổi đầu tiên đến lúc bàn giao vận hành.",
      intro:
        "Mọi sự phức tạp đều phải có lý do xác đáng. Mỗi dự án đi qua năm chặng minh bạch nhằm giữ cho mục tiêu kinh doanh, độ rõ ràng của trải nghiệm và khả năng bảo trì kỹ thuật luôn đồng hành từ ngày đầu.",
      aiDisciplineTitle:
        "Tốc độ nhờ công cụ AI, trách nhiệm kiến trúc ở con người",
      aiDisciplineBody:
        "Tôi ứng dụng các công cụ AI hiện đại một cách chọn lọc để tăng tốc khâu khảo sát phương án, dựng khung và kiểm tra lặp lại — không bao giờ thay thế tư duy kiến trúc, rà soát bảo mật hay trách nhiệm kỹ thuật trên từng dòng mã. Tốc độ chỉ có giá trị khi hệ thống bàn giao luôn mạch lạc, ổn định và dễ phát triển về sau.",
      engagements: {
        intro:
          "Mỗi sản phẩm có mức độ phức tạp, ràng buộc vận hành và bối cảnh đội ngũ khác nhau. Thay vì đưa ra gói cố định hay mốc thời gian áp đặt, tôi cùng bạn xác lập phạm vi, cách phối hợp và ngân sách một cách minh bạch ngay từ bước khám phá.",
        commercialNote:
          "Phạm vi công việc, các mốc bàn giao và mức đầu tư được thống nhất cụ thể sau khi cùng làm rõ mục tiêu và bối cảnh kỹ thuật.",
      },
    },
    conversation: {
      intro:
        "Dù bạn đang lên kế hoạch cho một sản phẩm web thương hiệu chủ lực, thay thế quy trình vận hành rời rạc, hay cân nhắc một quyết định kiến trúc quan trọng, hãy bắt đầu bằng một lời nhắn ngắn gọn. Không cần tài liệu đặc tả cầu kỳ ngay từ đầu.",
      composer: {
        intro:
          "Chọn nhanh nhóm nhu cầu và ghi vài dòng bối cảnh để tạo sẵn bản nháp email gọn gàng ngay trong ứng dụng thư của bạn.",
        disclosure:
          'Studio tôn trọng sự riêng tư và không lưu trữ thông tin liên hệ trên máy chủ. Khi chọn "Mở bản nháp email", nội dung sẽ được tạo sẵn trong ứng dụng email trên thiết bị để bạn chủ động rà soát và gửi trực tiếp tới Billy Tran.',
      },
    },
  },
};

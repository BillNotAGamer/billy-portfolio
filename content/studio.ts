import type { Locale } from "@/content/portfolio";
import { studioInvitationHeadline } from "./studio-invitation";

export type SolutionId =
  | "digital-brand-experiences"
  | "business-operations-automation"
  | "custom-software-platforms"
  | "technical-consulting-architecture"
  | "digital-product-reinvention";

export type EngagementModelId =
  | "end-to-end-product-development"
  | "technical-advisory-consulting"
  | "long-term-technical-partnership";

export type MethodStageId =
  "discover" | "architect" | "design-build" | "validate" | "deliver";

export type StudioSolution = {
  id: SolutionId;
  number: string;
  title: string;
  tagline: string;
  relevantTo: string;
  challenge: string;
  whenAppropriate: string;
  approach: string;
  deliverables: string[];
};

export type StudioMethodStage = {
  id: MethodStageId;
  number: string;
  title: string;
  summary: string;
  commercialValue: string;
  focus: string;
};

export type StudioEngagementModel = {
  id: EngagementModelId;
  number: string;
  title: string;
  bestFor: string;
  summary: string;
  howItWorks: string[];
};

export type StudioContent = {
  meta: {
    title: string;
    description: string;
    ogAlt: string;
  };
  chrome: {
    skipToContent: string;
    brandSubtitle: string;
    museumLinkLabel: string;
    currentLocationLabel: string;
    languageLabel: string;
    menuLabel: string;
    sectionNavLabel: string;
    primaryCta: string;
    backToTop: string;
    footerNote: string;
    footerChapter: string;
    sections: {
      solutions: string;
      evidence: string;
      method: string;
      conversation: string;
    };
  };
  invitation: {
    eyebrow: string;
    identity: string;
    headline: string;
    positioning: string;
    narrative: string;
    capabilities: string[];
    primaryCta: string;
    secondaryCta: string;
    pillars: [string, string, string];
    heroAltDesktop: string;
    heroAltMobile: string;
  };
  solutions: {
    eyebrow: string;
    title: string;
    intro: string;
    note: string;
    labels: {
      relevantTo: string;
      expandDetails: string;
      collapseDetails: string;
      challenge: string;
      whenAppropriate: string;
      approach: string;
      deliverables: string;
      evidence: string;
      discussSolution: string;
      noPublishedLink: string;
    };
    items: StudioSolution[];
  };
  evidence: {
    eyebrow: string;
    title: string;
    intro: string;
    plateCaption: string;
    plateAlt: string;
    billyEntry: {
      index: string;
      category: string;
      title: string;
      summary: string;
      highlights: string[];
      cta: string;
      badge: string;
    };
    labels: {
      publishedWorksHeading: string;
      readCaseStudy: string;
      openMuseum: string;
      approvalPending: string;
      documented: string;
      conceptualVisualNote: string;
      mappedToLabel: string;
    };
    emptyState: {
      title: string;
      body: string;
    };
    unavailableState: {
      title: string;
      body: string;
    };
  };
  method: {
    eyebrow: string;
    title: string;
    intro: string;
    plateCaption: string;
    plateAlt: string;
    aiDisciplineTitle: string;
    aiDisciplineBody: string;
    stageLabels: {
      commercialValue: string;
      focus: string;
      rationaleToggle: string;
    };
    stages: StudioMethodStage[];
    engagements: {
      eyebrow: string;
      title: string;
      intro: string;
      bestForLabel: string;
      commercialNote: string;
      items: StudioEngagementModel[];
    };
  };
  conversation: {
    eyebrow: string;
    title: string;
    intro: string;
    plateCaption: string;
    plateAlt: string;
    shareHeading: string;
    shareItems: Array<{ title: string; detail: string }>;
    channelsHeading: string;
    directEmailLabel: string;
    githubLabel: string;
    linkedinLabel: string;
    composer: {
      heading: string;
      intro: string;
      topicLabel: string;
      topicDefault: string;
      modelLabel: string;
      modelAny: string;
      contextLabel: string;
      contextPlaceholder: string;
      constraintsLabel: string;
      constraintsPlaceholder: string;
      openDraftCta: string;
      copyEmailCta: string;
      copiedEmailFeedback: string;
      copyFailedFeedback: string;
      prefilledFromNote: string;
      referenceProjectPrefix: string;
      disclosure: string;
      noJsNote: string;
      draftSubjectPrefix: string;
      draftBodyLabels: {
        greeting: string;
        topic: string;
        model: string;
        context: string;
        constraints: string;
        closing: string;
      };
    };
  };
};

export const STUDIO_CONTENT: Record<Locale, StudioContent> = {
  en: {
    meta: {
      title: "The Private Studio — Work With Billy Tran",
      description:
        "Independent Developer & Technical Consultant. I help ambitious businesses turn complex challenges into exceptional digital products — across strategy, architecture, design, and production engineering.",
      ogAlt:
        "BILLY — The Private Studio: architectural consultation atelier bathed in late-afternoon daylight.",
    },
    chrome: {
      skipToContent: "Skip to Studio content",
      brandSubtitle: "The Museum of Built Worlds",
      museumLinkLabel: "Return to Museum",
      currentLocationLabel: "The Private Studio",
      languageLabel: "Language",
      menuLabel: "Studio navigation",
      sectionNavLabel: "Studio chapters",
      primaryCta: "Discuss a project",
      backToTop: "Back to top",
      footerNote:
        "Independent practice · Business-minded. Design-conscious. Engineering-driven.",
      footerChapter: "Chapter VI — The Private Studio",
      sections: {
        solutions: "Solutions",
        evidence: "Evidence",
        method: "Method",
        conversation: "Conversation",
      },
    },
    invitation: {
      eyebrow: "Chapter VI · The Private Studio",
      identity: "Independent Developer & Technical Consultant",
      headline: studioInvitationHeadline.en,
      positioning:
        "I help ambitious businesses turn complex challenges into exceptional digital products.",
      narrative:
        "The Museum demonstrates what has been built. This Studio is where we examine what could be built together — combining product strategy, software architecture, distinctive design, and dependable production engineering under one accountable pair of hands.",
      capabilities: [
        "Product Strategy",
        "Software Architecture",
        "Interface Design",
        "Full-Stack Engineering",
        "Production Delivery",
      ],
      primaryCta: "Discuss a project",
      secondaryCta: "Explore solutions",
      pillars: ["Business-minded.", "Design-conscious.", "Engineering-driven."],
      heroAltDesktop:
        "Inside BILLY's Private Studio looking past a dark brushed-bronze entrance jamb toward the honed basalt creation table, architectural study models, walnut consultation chairs, and sunlit wooded hills.",
      heroAltMobile:
        "Portrait view inside BILLY's Private Studio framing the dark basalt creation table, architectural pavilion maquette, curved walnut consultation seating, and panoramic golden-hour glazing.",
    },
    solutions: {
      eyebrow: "02 · The Solutions",
      title:
        "Five ways I help businesses turn intent into dependable software.",
      intro:
        "Good design attracts; dependable engineering earns long-term trust. Each engagement starts from the business responsibility the software must carry — not from a pre-packaged template.",
      note: "I work independently and selectively across these five capability areas. Where a related published case study exists in the Museum archive, it is linked directly; where a capability has no publicly approved client record yet, none is invented.",
      labels: {
        relevantTo: "Relevant to",
        expandDetails: "View scope & deliverables",
        collapseDetails: "Hide details",
        challenge: "The business challenge",
        whenAppropriate: "When this fits",
        approach: "How I approach it",
        deliverables: "Representative deliverables",
        evidence: "Published evidence",
        discussSolution: "Discuss this direction",
        noPublishedLink:
          "Available as a consulting capability; no separate public case study is published yet.",
      },
      items: [
        {
          id: "digital-brand-experiences",
          number: "01",
          title: "Digital Brand Experiences",
          tagline:
            "Distinctive editorial and interactive web flagship platforms built to carry commercial positioning with authority.",
          relevantTo:
            "Hospitality groups, founders, and specialist businesses launching a flagship digital presence.",
          challenge:
            "Generic templates dilute a company's real credibility. When a product, hospitality group, or specialized business looks indistinguishable online, decision-makers struggle to see why it deserves serious attention.",
          whenAppropriate:
            "When launching a flagship digital presence, elevating brand positioning, or pairing high-craft storytelling with real customer journeys such as inquiry, discovery, or booking.",
          approach:
            "I align commercial positioning, editorial art direction, responsive performance budgets, and bespoke frontend engineering so the visual impression and technical execution reinforce each other.",
          deliverables: [
            "Editorial experience architecture and visual direction",
            "Bilingual responsive web implementation (Next.js / TypeScript)",
            "Curated interactive storytelling and restrained motion",
            "SEO foundations, accessibility checks, and lean asset delivery",
          ],
        },
        {
          id: "business-operations-automation",
          number: "02",
          title: "Business Operations & Automation",
          tagline:
            "Internal workspaces and structured workflows that replace scattered spreadsheets and brittle handoffs.",
          relevantTo:
            "Operations, logistics, finance, and service teams outgrowing ad-hoc spreadsheets and manual reconciliation.",
          challenge:
            "Growing teams often outgrow ad-hoc sheets, chat threads, and disconnected tools. Operational records drift, approvals become ambiguous, and financial or service data requires manual reconciliation.",
          whenAppropriate:
            "When sales, operations, finance, or service staff need clear role boundaries, trustworthy shared records, and workflows that reflect real business rules.",
          approach:
            "I start by mapping who acts, what each role is allowed to see, and where accountability transfers. From there I design the relational data model, validation boundaries, and calm operational interfaces together.",
          deliverables: [
            "Operational workflow mapping and role-permission matrices",
            "Relational database modeling and server-enforced business rules",
            "Role-aware internal workspaces and structured record tracking",
            "Reporting-ready data structures and audit-safe exports",
          ],
        },
        {
          id: "custom-software-platforms",
          number: "03",
          title: "Custom Software Platforms",
          tagline:
            "End-to-end digital products combining customer-facing portals, administrative back offices, and reliable APIs.",
          relevantTo:
            "Businesses whose service model requires a purpose-built client portal and internal back office they own outright.",
          challenge:
            "Off-the-shelf SaaS tools rarely fit differentiated service models cleanly, forcing customers and internal staff to stitch together inconsistent portals and manual workarounds.",
          whenAppropriate:
            "When a business needs a purpose-built platform — such as a client self-service portal, reservation and content back office, or bespoke multi-role web application — owned cleanly by the organization.",
          approach:
            "I architect interfaces, server APIs, authentication, media handling, and persistence as one coherent modular monolith so the product stays understandable, secure, and straightforward for future maintainers.",
          deliverables: [
            "Full-stack application architecture and database schema",
            "Customer-facing portals paired with staff administration tools",
            "Authentication, authorization, and protected media pipelines",
            "Automated tests, deployment runbooks, and clean source handoff",
          ],
        },
        {
          id: "technical-consulting-architecture",
          number: "04",
          title: "Technical Consulting & Architecture",
          tagline:
            "Architectural clarity and disciplined technical review for founders and teams navigating critical system, security, or delivery decisions.",
          relevantTo:
            "Founders and engineering leads evaluating architecture, security boundaries, codebases, or major build decisions.",
          challenge:
            "Early technical shortcuts — unclear domain boundaries, fragile authentication, over-engineered infrastructure, or poorly scoped vendor proposals — compound quietly until they stall product delivery.",
          whenAppropriate:
            "Before committing major engineering budget to a new build, when evaluating an existing codebase, or when a team needs a grounded outside technical perspective on architecture, security, and maintainability.",
          approach:
            "I inspect the actual codebase, requirements, and operational constraints rather than delivering abstract slide decks, translating technical trade-offs into concrete business decisions and sequenced action plans.",
          deliverables: [
            "Architecture and codebase audit with prioritized risk register",
            "Data model, security boundary, and deployment review",
            "Technical specification and pragmatic build-vs-buy guidance",
            "Implementation oversight and engineering review cadence",
          ],
        },
        {
          id: "digital-product-reinvention",
          number: "05",
          title: "Digital Product Reinvention",
          tagline:
            "Deliberate modernization of existing web products without losing operational continuity or hard-won user trust.",
          relevantTo:
            "Established businesses modernizing legacy interfaces, mobile usability, bilingual delivery, or underlying technical foundations.",
          challenge:
            "Legacy interfaces and accumulated technical debt make routine improvements slow, frustrate customers on mobile devices, and hold back commercial positioning — yet a reckless rewrite carries unacceptable risk.",
          whenAppropriate:
            "When an established digital product still serves a real business need but requires a cleaner user experience, stronger performance, bilingual support, or a healthier technical foundation.",
          approach:
            "I preserve proven domain rules and data integrity while restructuring the frontend experience, information hierarchy, and underlying system boundaries in verifiable, low-risk milestones.",
          deliverables: [
            "Experience, performance, and accessibility diagnostic",
            "Incremental migration plan protecting live workflows",
            "Redesigned responsive interface and component architecture",
            "Regression verification across critical user and staff journeys",
          ],
        },
      ],
    },
    evidence: {
      eyebrow: "03 · The Evidence",
      title: "Claims stay connected to published work you can inspect.",
      intro:
        "Everything shown here comes directly from the Museum's live publication layer. Where client identities or product screenshots are still pending formal approval, the record states that boundary openly rather than substituting unverified claims.",
      plateCaption:
        "The Evidence Wall — architectural study drawings, material specimens, and Museum exhibition plates inside The Private Studio.",
      plateAlt:
        "View along the honed limestone Evidence Wall inside BILLY's Private Studio, showing framed architectural drawings, Museum plates, material tiles, glowing alabaster lamp, and dark walnut credenza.",
      billyEntry: {
        index: "00",
        category: "Live Architectural & Engineering Proof",
        title: "BILLY — The Museum of Built Worlds",
        summary:
          "A bilingual creative engineering flagship uniting a custom Blender-authored WebGL2 architectural museum, a Next.js 16 modular monolith, PostgreSQL publication workflows, TOTP-protected administration, and strict public media governance.",
        highlights: [
          "Real-time 3D architectural journey with full no-JS and reduced-motion editorial fallback",
          "Private single-owner CMS with immutable releases, audit trails, and approval-gated media",
          "Bilingual English/Vietnamese architecture designed for strict runtime and security boundaries",
        ],
        cta: "Enter the Museum",
        badge: "Live public artifact",
      },
      labels: {
        publishedWorksHeading: "Published case studies from the archive",
        readCaseStudy: "Inspect case study",
        openMuseum: "Enter the Museum",
        approvalPending: "Client identity & product media approval pending",
        documented: "Published case study",
        conceptualVisualNote:
          "Detailed workflow and architecture studies are presented using documented editorial diagrams until client-approved media is published.",
        mappedToLabel: "Relevant to",
      },
      emptyState: {
        title: "Published case studies are currently being curated.",
        body: "No individual client case studies are published in the public archive at this moment. You can still explore BILLY's live Museum architecture above or reach out directly to discuss relevant technical capabilities.",
      },
      unavailableState: {
        title: "The project archive is temporarily unavailable.",
        body: "Published case studies could not be loaded right now. All Studio capabilities, process documentation, and direct contact channels remain fully available below.",
      },
    },
    method: {
      eyebrow: "04 · The Method",
      title: "Disciplined from first question to production handoff.",
      intro:
        "Complexity must earn its place. Every engagement follows a transparent five-stage sequence designed to keep business goals, user clarity, and engineering durability aligned from day one.",
      plateCaption:
        "The Creation Table — dark honed basalt, architectural drawings, brass instruments, material samples, and physical study models.",
      plateAlt:
        "Close perspective across the monolithic dark basalt Creation Table with architectural scale models, rolled vellum drawings, drafting sheet, brass compass, and stone and walnut material specimens.",
      aiDisciplineTitle:
        "AI-assisted engineering, governed by engineering judgment",
      aiDisciplineBody:
        "Where appropriate, I use modern AI tooling to accelerate exploration, scaffolding, and repetitive verification — never as a substitute for architectural ownership, security review, or line-by-line accountability. Faster execution only counts when the engineering bar stays uncompromised.",
      stageLabels: {
        commercialValue: "Commercial value",
        focus: "Key output",
        rationaleToggle: "Why this stage matters",
      },
      stages: [
        {
          id: "discover",
          number: "01",
          title: "Discover",
          summary:
            "Clarify business objectives, user roles, operational bottlenecks, and hard constraints before drawing screens or schemas.",
          commercialValue:
            "Prevents investing budget into impressive-looking features that miss the real operational or commercial problem.",
          focus:
            "Validated problem framing, role boundaries, and realistic scope.",
        },
        {
          id: "architect",
          number: "02",
          title: "Architect",
          summary:
            "Establish information architecture, relational data models, security boundaries, and technical trade-offs explicitly.",
          commercialValue:
            "Surfaces costly decisions early while adjustments remain inexpensive, protecting long-term maintainability.",
          focus: "System blueprint, domain contracts, and milestone sequence.",
        },
        {
          id: "design-build",
          number: "03",
          title: "Design & Build",
          summary:
            "Design the interface language and implement frontend, backend, database, and content workflows together as one cohesive system.",
          commercialValue:
            "Removes the handoff gap between design intent and production code so real edge cases are resolved directly in working builds.",
          focus:
            "Iterative production-grade builds inspectable in the browser.",
        },
        {
          id: "validate",
          number: "04",
          title: "Validate",
          summary:
            "Verify real viewports, bilingual copy, keyboard accessibility, performance budgets, security rules, and failure states.",
          commercialValue:
            "Replaces assumptions with concrete verification evidence before customers or internal teams rely on the release.",
          focus:
            "Automated checks, cross-browser evidence, and honest discrepancy review.",
        },
        {
          id: "deliver",
          number: "05",
          title: "Deliver",
          summary:
            "Deploy cleanly with clear operational documentation, reproducible builds, and complete source ownership.",
          commercialValue:
            "Leaves your organization with an asset it genuinely understands, controls, and can evolve without vendor lock-in.",
          focus: "Production release, operational runbooks, and clean handoff.",
        },
      ],
      engagements: {
        eyebrow: "Engagement Models",
        title: "Structured around how your team actually needs to work.",
        intro:
          "Because every product carries different complexity, constraints, and internal capacity, I do not publish artificial fixed packages or arbitrary timelines. Structure, scope, and investment are established openly during initial discovery.",
        bestForLabel: "Best suited when",
        commercialNote:
          "Scope, budget, and delivery milestones are defined collaboratively once the actual requirements and technical context are understood.",
        items: [
          {
            id: "end-to-end-product-development",
            number: "A",
            title: "End-to-End Product Development",
            bestFor:
              "Founders and businesses building a new flagship web experience, customer portal, or internal operational system from concept to production.",
            summary:
              "Full responsibility across discovery, architecture, interface design, full-stack implementation, verification, and production release.",
            howItWorks: [
              "Defined around clear deliverables and verifiable review checkpoints",
              "Direct, single-point communication with the person designing and writing the system",
              "Complete codebase ownership and operational handoff at completion",
            ],
          },
          {
            id: "technical-advisory-consulting",
            number: "B",
            title: "Technical Advisory & Consulting",
            bestFor:
              "Decision-makers or engineering teams who need clear architectural direction, a codebase and security review, or help scoping a critical initiative.",
            summary:
              "Focused architectural analysis across system design, data modeling, product feasibility, frontend performance, and delivery risk.",
            howItWorks: [
              "Grounded in direct inspection of your real goals, systems, and constraints",
              "Clear written recommendations accessible to both leadership and developers",
              "Can stand alone or transition smoothly into hands-on implementation",
            ],
          },
          {
            id: "long-term-technical-partnership",
            number: "C",
            title: "Long-term Technical Partnership",
            bestFor:
              "Organizations with an evolving digital product that benefit from continuous architectural stewardship, measured iteration, and dependable engineering craft.",
            summary:
              "Ongoing product evolution, new capabilities, performance care, and technical guidance aligned with your business roadmap.",
            howItWorks: [
              "Prioritized roadmap cycles shaped around real user and operational feedback",
              "Preserves architectural coherence as features and content grow",
              "Flexible cadence agreed openly according to product stage",
            ],
          },
        ],
      },
    },
    conversation: {
      eyebrow: "05 · The Conversation",
      title: "Let's build what comes next.",
      intro:
        "If you are planning a digital product, modernizing an operational system, or weighing an important architectural decision, start with a straightforward note. No lengthy brief or formal RFP is required.",
      plateCaption:
        "The Consultation Space — curved walnut, ivory wool bouclé, spun bronze, and quiet afternoon light.",
      plateAlt:
        "Intimate Consultation Space beside floor-to-ceiling bronze-finned panoramic glazing, featuring two curved walnut and ivory bouclé lounge chairs, a conical bronze side table, and a woven jute rug.",
      shareHeading: "What helps start a productive conversation",
      shareItems: [
        {
          title: "Business or product context",
          detail:
            "What your organization does and who the software is meant to serve.",
        },
        {
          title: "The challenge to solve",
          detail:
            "Where friction, manual work, brand dilution, or technical limits are holding you back.",
        },
        {
          title: "Desired outcome",
          detail:
            "What a genuinely useful, successful result looks like for your team or customers.",
        },
        {
          title: "Scope, constraints, or timeline",
          detail:
            "Any existing systems, target launch windows, or practical boundaries to keep in mind.",
        },
      ],
      channelsHeading: "Direct channels",
      directEmailLabel: "Direct email",
      githubLabel: "GitHub — inspect engineering work",
      linkedinLabel: "LinkedIn — professional profile",
      composer: {
        heading: "Prepare a project inquiry",
        intro:
          "Optionally select a focus area and add a few lines of context to pre-fill a clean email draft in your own mail client.",
        topicLabel: "Primary focus",
        topicDefault: "General project or consulting discussion",
        modelLabel: "Preferred collaboration model",
        modelAny: "Open to discussing the right fit",
        contextLabel: "Context & challenge (optional)",
        contextPlaceholder:
          "Briefly describe your business context, the challenge you want to solve, and what outcome matters most...",
        constraintsLabel:
          "Timeline, existing systems, or constraints (optional)",
        constraintsPlaceholder:
          "Target launch window, current stack, bilingual requirements, or key constraints...",
        openDraftCta: "Open email draft",
        copyEmailCta: "Copy email address",
        copiedEmailFeedback: "Email address copied to clipboard.",
        copyFailedFeedback:
          "Clipboard access was unavailable — you can copy the address directly above.",
        prefilledFromNote: "Focus pre-selected — adjust freely below:",
        referenceProjectPrefix: "Reference case study:",
        disclosure:
          'This Studio does not submit or store inquiries on any server. Selecting "Open email draft" transfers your notes into your configured email application — review and send the message yourself to reach Billy Tran.',
        noJsNote:
          "Prefer to write directly? Use the email link to open a new message in your mail client.",
        draftSubjectPrefix: "Project Inquiry — The Private Studio",
        draftBodyLabels: {
          greeting: "Hi Billy,",
          topic: "Focus area",
          model: "Collaboration model",
          context: "Context & challenge",
          constraints: "Scope, constraints & timeline",
          closing: "Looking forward to discussing next steps.",
        },
      },
    },
  },
  vi: {
    meta: {
      title: "Không Gian Studio Riêng — Hợp Tác Cùng Billy Tran",
      description:
        "Lập trình viên độc lập & Tư vấn kỹ thuật. Tôi đồng hành cùng những doanh nghiệp giàu khát vọng chuyển hóa các bài toán phức tạp thành sản phẩm số xuất sắc — từ chiến lược, kiến trúc, thiết kế đến triển khai hoàn thiện.",
      ogAlt:
        "BILLY — Không Gian Studio Riêng: phòng tư vấn kiến trúc trong ánh nắng cuối chiều.",
    },
    chrome: {
      skipToContent: "Chuyển tới nội dung Studio",
      brandSubtitle: "Bảo tàng của những thế giới được kiến tạo",
      museumLinkLabel: "Quay lại Bảo tàng",
      currentLocationLabel: "Không gian Studio riêng",
      languageLabel: "Ngôn ngữ",
      menuLabel: "Điều hướng Studio",
      sectionNavLabel: "Các chương trong Studio",
      primaryCta: "Trao đổi về dự án",
      backToTop: "Về đầu trang",
      footerNote:
        "Hành nghề độc lập · Tư duy kinh doanh. Nhạy bén thiết kế. Vững vàng kỹ thuật.",
      footerChapter: "Chương VI — Không Gian Studio Riêng",
      sections: {
        solutions: "Giải pháp",
        evidence: "Minh chứng",
        method: "Phương pháp",
        conversation: "Trao đổi",
      },
    },
    invitation: {
      eyebrow: "Chương VI · Không Gian Studio Riêng",
      identity: "Lập trình viên độc lập & Tư vấn kỹ thuật",
      headline: studioInvitationHeadline.vi,
      positioning:
        "Tôi đồng hành cùng những doanh nghiệp giàu khát vọng chuyển hóa các bài toán phức tạp thành sản phẩm số xuất sắc.",
      narrative:
        "Bảo tàng cho thấy những gì đã được xây dựng. Không gian Studio này là nơi chúng ta cùng xem xét điều có thể kiến tạo tiếp theo — kết nối chiến lược sản phẩm, kiến trúc phần mềm, thiết kế có bản sắc và kỹ thuật triển khai vững vàng trong một quy trình thống nhất, rõ trách nhiệm.",
      capabilities: [
        "Chiến lược sản phẩm",
        "Kiến trúc phần mềm",
        "Thiết kế giao diện",
        "Kỹ thuật Full-Stack",
        "Triển khai vận hành",
      ],
      primaryCta: "Trao đổi về dự án",
      secondaryCta: "Khám phá giải pháp",
      pillars: [
        "Tư duy kinh doanh.",
        "Nhạy bén thiết kế.",
        "Vững vàng kỹ thuật.",
      ],
      heroAltDesktop:
        "Không gian bên trong Private Studio của BILLY, nhìn qua khung cửa đồng tối hướng về bàn chế tác đá basalt, mô hình kiến trúc, khu vực tiếp khách gỗ óc chó và dãy đồi chiều hoàng hôn.",
      heroAltMobile:
        "Góc nhìn dọc bên trong Private Studio của BILLY, nổi bật bàn đá basalt nguyên khối, mô hình kiến trúc, ghế tiếp khách gỗ óc chó và khung kính toàn cảnh ánh hoàng hôn.",
    },
    solutions: {
      eyebrow: "02 · Giải Pháp",
      title:
        "Năm hướng đồng hành giúp doanh nghiệp biến mục tiêu thành sản phẩm số đáng tin cậy.",
      intro:
        "Thiết kế tốt thu hút sự chú ý; kỹ thuật tốt tạo dựng niềm tin dài lâu. Mỗi dự án đều bắt đầu từ trách nhiệm kinh doanh thực tế mà phần mềm cần gánh vác — không phải từ một khuôn mẫu có sẵn.",
      note: "Tôi làm việc độc lập và chọn lọc trên năm nhóm năng lực dưới đây. Những dự án đã được công bố trong kho lưu trữ Bảo tàng được liên kết trực tiếp; những hướng năng lực chưa có hồ sơ khách hàng công khai đều được trình bày minh bạch, không tạo dựng minh chứng giả.",
      labels: {
        relevantTo: "Phù hợp với",
        expandDetails: "Xem phạm vi & đầu ra",
        collapseDetails: "Thu gọn chi tiết",
        challenge: "Bài toán kinh doanh",
        whenAppropriate: "Khi nào phù hợp",
        approach: "Cách tôi tiếp cận",
        deliverables: "Sản phẩm bàn giao tiêu biểu",
        evidence: "Minh chứng đã công bố",
        discussSolution: "Trao đổi theo hướng này",
        noPublishedLink:
          "Năng lực tư vấn và triển khai sẵn sàng; hiện chưa có hồ sơ dự án công khai riêng cho nhóm này.",
      },
      items: [
        {
          id: "digital-brand-experiences",
          number: "01",
          title: "Trải Nghiệm Thương Hiệu Số",
          tagline:
            "Những nền tảng web đại diện giàu tính biên tập và tương tác, truyền tải vị thế thương hiệu một cách thuyết phục.",
          relevantTo:
            "Doanh nghiệp dịch vụ, thương hiệu chuyên biệt và nhà sáng lập xây dựng nền tảng web đại diện chủ lực.",
          challenge:
            "Các giao diện rập khuôn làm mờ đi bản sắc và năng lực thật của doanh nghiệp. Khi sự hiện diện số thiếu chiều sâu, khách hàng và đối tác khó nhận ra lý do họ nên lựa chọn bạn.",
          whenAppropriate:
            "Khi doanh nghiệp cần ra mắt nền tảng thương hiệu chủ lực, nâng tầm định vị thị trường, hoặc kết nối câu chuyện thương hiệu tinh tế với hành trình khám phá, đặt lịch hay liên hệ.",
          approach:
            "Tôi đồng bộ hóa định vị thương mại, nghệ thuật biên tập, ngân sách hiệu năng đa thiết bị và kỹ thuật frontend tinh gọn để cảm nhận thị giác và độ ổn định kỹ thuật nâng đỡ lẫn nhau.",
          deliverables: [
            "Kiến trúc trải nghiệm biên tập và định hướng thị giác",
            "Triển khai web song ngữ đa thiết bị (Next.js / TypeScript)",
            "Tương tác chọn lọc và chuyển động tiết chế, có chủ đích",
            "Nền tảng SEO, kiểm chứng khả năng tiếp cận và tối ưu tài nguyên",
          ],
        },
        {
          id: "business-operations-automation",
          number: "02",
          title: "Vận Hành Doanh Nghiệp & Tự Động Hóa",
          tagline:
            "Không gian làm việc nội bộ và quy trình có cấu trúc thay thế bảng tính rời rạc và những điểm bàn giao dễ sai sót.",
          relevantTo:
            "Đội ngũ vận hành, logistics, tài chính và dịch vụ cần vượt qua giới hạn bảng tính rời rạc và đối soát thủ công.",
          challenge:
            "Khi doanh nghiệp tăng trưởng, các file bảng tính rời rạc, trao đổi qua tin nhắn và công cụ tách biệt khiến dữ liệu vận hành bị lệch, quyền phê duyệt thiếu rõ ràng và đối soát tài chính tốn nhiều công sức thủ công.",
          whenAppropriate:
            "Khi bộ phận kinh doanh, vận hành, kế toán hoặc dịch vụ cần phân quyền rành mạch, dữ liệu dùng chung nhất quán và quy trình phản ánh đúng quy tắc thực tế của doanh nghiệp.",
          approach:
            "Tôi bắt đầu từ việc làm rõ ai thao tác, mỗi vai trò được xem và sửa gì, cũng như trách nhiệm chuyển giao ở đâu. Từ đó thiết kế mô hình dữ liệu quan hệ, lớp kiểm soát nghiệp vụ và giao diện vận hành mạch lạc.",
          deliverables: [
            "Chuẩn hóa quy trình vận hành và ma trận phân quyền theo vai trò",
            "Mô hình dữ liệu quan hệ và quy tắc nghiệp vụ kiểm soát phía máy chủ",
            "Không gian làm việc nội bộ rõ ràng cho theo dõi hồ sơ và chi phí",
            "Cấu trúc dữ liệu sẵn sàng cho báo cáo và xuất sổ sách đáng tin cậy",
          ],
        },
        {
          id: "custom-software-platforms",
          number: "03",
          title: "Nền Tảng Phần Mềm May Đo",
          tagline:
            "Sản phẩm số trọn vẹn kết nối cổng tương tác khách hàng, hệ thống quản trị nội bộ và lớp API ổn định.",
          relevantTo:
            "Doanh nghiệp có mô hình dịch vụ đặc thù cần cổng khách hàng và hệ quản trị nội bộ thuộc quyền sở hữu trọn vẹn.",
          challenge:
            "Phần mềm đóng gói sẵn hiếm khi khớp hoàn toàn với mô hình dịch vụ đặc thù, buộc cả khách hàng lẫn nhân sự nội bộ phải chắp vá nhiều công cụ không đồng bộ.",
          whenAppropriate:
            "Khi doanh nghiệp cần một nền tảng riêng — như cổng tự phục vụ cho khách hàng, hệ thống đặt dịch vụ đi kèm quản trị nội bộ, hoặc ứng dụng web đa vai trò thuộc quyền sở hữu toàn diện của tổ chức.",
          approach:
            "Tôi kiến trúc giao diện, API máy chủ, xác thực, quản lý media và cơ sở dữ liệu trong một khối mô-đun mạch lạc, đảm bảo sản phẩm an toàn, rõ ràng và dễ bảo trì lâu dài.",
          deliverables: [
            "Kiến trúc ứng dụng full-stack và lược đồ cơ sở dữ liệu",
            "Cổng người dùng cuối kết nối liền mạch với khu vực quản trị",
            "Xác thực, phân quyền và quy trình xử lý media được kiểm soát",
            "Bộ kiểm thử tự động, tài liệu vận hành và bàn giao mã nguồn sạch",
          ],
        },
        {
          id: "technical-consulting-architecture",
          number: "04",
          title: "Tư Vấn Kỹ Thuật & Kiến Trúc",
          tagline:
            "Góc nhìn kiến trúc rõ ràng và rà soát kỹ thuật kỷ luật giúp nhà sáng lập và đội ngũ đưa ra quyết định đúng đắn về hệ thống, bảo mật và triển khai.",
          relevantTo:
            "Nhà sáng lập và trưởng nhóm kỹ thuật đang đánh giá kiến trúc, ranh giới bảo mật, mã nguồn hoặc phạm vi xây dựng lớn.",
          challenge:
            "Những quyết định vội vàng ở giai đoạn đầu — ranh giới nghiệp vụ mập mờ, xác thực lỏng lẻo, hạ tầng phức tạp không cần thiết hoặc phạm vi triển khai thiếu thực tế — thường âm thầm làm chậm toàn bộ sản phẩm về sau.",
          whenAppropriate:
            "Trước khi đầu tư ngân sách lớn cho một sản phẩm mới, khi cần rà soát một hệ thống đang chạy, hoặc khi đội ngũ cần góc nhìn kỹ thuật khách quan, thực chất về kiến trúc, bảo mật và khả năng bảo trì.",
          approach:
            "Tôi đi thẳng vào mã nguồn, yêu cầu nghiệp vụ và ràng buộc vận hành thực tế thay vì đưa ra những bản thuyết trình chung chung, chuyển hóa đánh đổi kỹ thuật thành lộ trình hành động rõ ràng cho người ra quyết định.",
          deliverables: [
            "Đánh giá kiến trúc, mã nguồn và danh mục rủi ro theo mức độ ưu tiên",
            "Rà soát mô hình dữ liệu, ranh giới bảo mật và phương án triển khai",
            "Đặc tả kỹ thuật và tư vấn thực tế giữa tự xây dựng và dùng công cụ sẵn có",
            "Đồng hành kiểm soát chất lượng trong các chặng triển khai trọng yếu",
          ],
        },
        {
          id: "digital-product-reinvention",
          number: "05",
          title: "Tái Định Hình Sản Phẩm Số",
          tagline:
            "Nâng cấp toàn diện sản phẩm web hiện hữu mà vẫn giữ trọn tính liên tục trong vận hành và niềm tin người dùng.",
          relevantTo:
            "Doanh nghiệp cần hiện đại hóa giao diện cũ, tối ưu trải nghiệm di động, bổ sung song ngữ hoặc củng cố nền tảng kỹ thuật.",
          challenge:
            "Giao diện lỗi thời và nợ kỹ thuật tích tụ khiến việc cập nhật ngày càng chậm, trải nghiệm trên thiết bị di động thiếu mượt mà và hình ảnh thương hiệu tụt hậu — nhưng đập đi xây lại thiếu kiểm soát lại tiềm ẩn quá nhiều rủi ro.",
          whenAppropriate:
            "Khi một sản phẩm số đang phục vụ đúng nhu cầu kinh doanh nhưng cần làm mới trải nghiệm người dùng, cải thiện tốc độ, bổ sung song ngữ hoặc củng cố lại nền tảng kỹ thuật.",
          approach:
            "Tôi giữ gìn các quy tắc nghiệp vụ cốt lõi và tính toàn vẹn dữ liệu, đồng thời tái cấu trúc giao diện, phân cấp thông tin và ranh giới hệ thống theo từng chặng có thể kiểm chứng rõ ràng.",
          deliverables: [
            "Đánh giá trải nghiệm người dùng, hiệu năng và khả năng tiếp cận",
            "Kế hoạch chuyển đổi từng bước bảo vệ quy trình đang vận hành",
            "Thiết kế lại giao diện đa thiết bị và hệ thành phần dễ mở rộng",
            "Kiểm thử hồi quy trên các luồng trọng yếu của khách hàng và nhân sự",
          ],
        },
      ],
    },
    evidence: {
      eyebrow: "03 · Minh Chứng",
      title: "Mọi năng lực đều gắn với sản phẩm đã công bố có thể kiểm chứng.",
      intro:
        "Danh mục dưới đây được đọc trực tiếp từ lớp xuất bản công khai của Bảo tàng. Với các dự án mà danh tính khách hàng hoặc hình ảnh thực tế vẫn đang chờ phê duyệt chính thức, ranh giới đó luôn được nêu rõ thay vì thay thế bằng những tuyên bố chưa được xác thực.",
      plateCaption:
        "Bức Tường Minh Chứng — bản vẽ kiến trúc, mẫu vật liệu và các bản trưng bày Bảo tàng bên trong Private Studio.",
      plateAlt:
        "Góc nhìn dọc theo Bức Tường Minh Chứng bằng đá vôi mài bên trong Private Studio của BILLY, trưng bày bản vẽ kiến trúc đóng khung đồng, hình ảnh Bảo tàng, mẫu vật liệu, đèn đá alabaster và tủ gỗ óc chó.",
      billyEntry: {
        index: "00",
        category: "Minh chứng kiến trúc & kỹ thuật trực tiếp",
        title: "BILLY — Bảo tàng của những thế giới được kiến tạo",
        summary:
          "Nền tảng kỹ thuật sáng tạo song ngữ kết hợp bảo tàng kiến trúc 3D WebGL2 dựng từ Blender, ứng dụng mô-đun Next.js 16, quy trình xuất bản PostgreSQL, khu vực quản trị bảo vệ bằng TOTP và cơ chế kiểm duyệt media công khai.",
        highlights: [
          "Hành trình kiến trúc 3D thời gian thực đi kèm phiên bản đọc đầy đủ không cần WebGL hay JavaScript",
          "Hệ quản trị nội dung riêng với bản phát hành bất biến, nhật ký kiểm toán và media có kiểm duyệt",
          "Kiến trúc song ngữ Anh–Việt chú trọng ranh giới bảo mật và hiệu năng từng tuyến trang",
        ],
        cta: "Bước vào Bảo tàng",
        badge: "Sản phẩm công khai trực tiếp",
      },
      labels: {
        publishedWorksHeading: "Hồ sơ dự án đã công bố từ kho lưu trữ",
        readCaseStudy: "Xem hồ sơ dự án",
        openMuseum: "Bước vào Bảo tàng",
        approvalPending:
          "Đang chờ duyệt danh tính khách hàng & hình ảnh thực tế",
        documented: "Hồ sơ dự án đã công bố",
        conceptualVisualNote:
          "Luồng vận hành và kiến trúc được trình bày bằng sơ đồ biên tập đã kiểm chứng trong thời gian chờ duyệt hình ảnh sản phẩm từ khách hàng.",
        mappedToLabel: "Liên quan tới",
      },
      emptyState: {
        title: "Các hồ sơ dự án công khai đang được biên tập.",
        body: "Hiện chưa có hồ sơ dự án khách hàng riêng lẻ nào được xuất bản trong kho lưu trữ công khai. Bạn vẫn có thể khám phá kiến trúc Bảo tàng BILLY trực tiếp ở trên hoặc trao đổi trực tiếp để tìm hiểu năng lực kỹ thuật phù hợp.",
      },
      unavailableState: {
        title: "Kho lưu trữ dự án tạm thời chưa kết nối được.",
        body: "Các hồ sơ dự án đã công bố hiện chưa thể tải vào lúc này. Toàn bộ nội dung giải pháp, phương pháp làm việc và kênh liên hệ trực tiếp bên dưới vẫn hoạt động đầy đủ.",
      },
    },
    method: {
      eyebrow: "04 · Phương Pháp",
      title: "Kỷ luật từ câu hỏi đầu tiên đến lúc bàn giao vận hành.",
      intro:
        "Sự phức tạp phải xứng đáng với vị trí của nó. Mọi dự án đều đi qua năm chặng minh bạch nhằm giữ cho mục tiêu kinh doanh, độ rõ ràng của trải nghiệm và sự bền vững kỹ thuật luôn đồng hành từ ngày đầu.",
      plateCaption:
        "Bàn Chế Tác — đá basalt tối mài mịn, bản vẽ kiến trúc, dụng cụ đồng, mẫu vật liệu và mô hình nghiên cứu không gian.",
      plateAlt:
        "Cận cảnh Bàn Chế Tác bằng đá basalt nguyên khối với mô hình kiến trúc, cuộn bản vẽ giấy can, bản mặt bằng, compa đồng và các mẫu đá, gỗ óc chó.",
      aiDisciplineTitle:
        "Kỹ thuật có hỗ trợ AI, đặt dưới kỷ luật và trách nhiệm kỹ thuật",
      aiDisciplineBody:
        "Khi phù hợp, tôi sử dụng các công cụ AI hiện đại để tăng tốc khâu khám phá phương án, dựng khung và kiểm tra lặp lại — không bao giờ thay thế tư duy kiến trúc, đánh giá bảo mật hay trách nhiệm rà soát từng chi tiết mã nguồn. Tốc độ chỉ có giá trị khi chuẩn chất lượng kỹ thuật được giữ vững.",
      stageLabels: {
        commercialValue: "Giá trị thương mại",
        focus: "Kết quả trọng tâm",
        rationaleToggle: "Vì sao chặng này quan trọng",
      },
      stages: [
        {
          id: "discover",
          number: "01",
          title: "Khám Phá",
          summary:
            "Làm rõ mục tiêu kinh doanh, trách nhiệm từng vai trò, điểm nghẽn vận hành và ràng buộc thực tế trước khi thiết kế hay dựng dữ liệu.",
          commercialValue:
            "Tránh đầu tư ngân sách vào tính năng hình thức nhưng không giải quyết đúng bài toán kinh doanh hoặc vận hành.",
          focus: "Khung bài toán xác thực, bản đồ vai trò và phạm vi thực tế.",
        },
        {
          id: "architect",
          number: "02",
          title: "Kiến Trúc",
          summary:
            "Xác lập cấu trúc thông tin, mô hình dữ liệu quan hệ, ranh giới bảo mật và các đánh đổi kỹ thuật một cách minh bạch.",
          commercialValue:
            "Nhận diện sớm những quyết định tốn kém khi vẫn dễ điều chỉnh, bảo vệ khả năng bảo trì lâu dài.",
          focus:
            "Bản thiết kế hệ thống mạch lạc, hợp đồng dữ liệu và lộ trình chặng.",
        },
        {
          id: "design-build",
          number: "03",
          title: "Thiết Kế & Xây Dựng",
          summary:
            "Định hình giao diện đồng thời triển khai frontend, backend, cơ sở dữ liệu và luồng nội dung thành một sản phẩm thống nhất.",
          commercialValue:
            "Xóa bỏ khoảng cách bàn giao giữa thiết kế và mã nguồn thực tế, xử lý ngay các tình huống ngoại lệ khi sản phẩm thành hình.",
          focus:
            "Các bản dựng hoạt động thực tế có thể kiểm tra trực tiếp trên trình duyệt.",
        },
        {
          id: "validate",
          number: "04",
          title: "Kiểm Chứng",
          summary:
            "Kiểm tra thực tế trên nhiều màn hình, độ tự nhiên song ngữ, tiếp cận bàn phím, ngân sách hiệu năng, bảo mật và trạng thái lỗi.",
          commercialValue:
            "Thay thế giả định bằng bằng chứng kiểm chứng rõ ràng trước khi khách hàng hoặc đội ngũ vận hành sử dụng.",
          focus:
            "Kiểm thử tự động, đối chiếu đa trình duyệt và rà soát thẳng thắn các sai lệch.",
        },
        {
          id: "deliver",
          number: "05",
          title: "Bàn Giao",
          summary:
            "Triển khai ổn định kèm tài liệu vận hành rõ ràng, quy trình dựng lại minh bạch và quyền sở hữu mã nguồn trọn vẹn.",
          commercialValue:
            "Giúp tổ chức thực sự làm chủ tài sản công nghệ của mình và chủ động phát triển mà không bị phụ thuộc.",
          focus:
            "Phát hành chính thức, tài liệu vận hành và hỗ trợ chuyển giao.",
        },
      ],
      engagements: {
        eyebrow: "Hình Thức Hợp Tác",
        title: "Linh hoạt theo đúng cách đội ngũ của bạn cần phối hợp.",
        intro:
          "Mỗi sản phẩm có mức độ phức tạp, ràng buộc và nguồn lực nội bộ khác nhau; vì vậy tôi không niêm yết các gói giá cố định hay mốc thời gian áp đặt. Phạm vi, ngân sách và tiến độ luôn được thống nhất minh bạch qua trao đổi thực tế.",
        bestForLabel: "Phù hợp nhất khi",
        commercialNote:
          "Phạm vi công việc, mức đầu tư và lộ trình bàn giao được xác lập cụ thể sau khi cùng làm rõ yêu cầu và bối cảnh kỹ thuật.",
        items: [
          {
            id: "end-to-end-product-development",
            number: "A",
            title: "Phát Triển Sản Phẩm Trọn Gói",
            bestFor:
              "Nhà sáng lập và doanh nghiệp xây dựng trải nghiệm web thương hiệu chủ lực, cổng khách hàng hoặc hệ thống vận hành nội bộ từ ý tưởng đến khi ra mắt.",
            summary:
              "Đảm nhiệm trọn vẹn từ khám phá yêu cầu, kiến trúc, thiết kế giao diện, kỹ thuật full-stack, kiểm chứng đến triển khai chính thức.",
            howItWorks: [
              "Xác định theo từng sản phẩm đầu ra rõ ràng và mốc rà soát kiểm chứng được",
              "Trao đổi trực tiếp một-một với chính người thiết kế và lập trình hệ thống",
              "Bàn giao toàn bộ quyền sở hữu mã nguồn và tài liệu vận hành khi hoàn tất",
            ],
          },
          {
            id: "technical-advisory-consulting",
            number: "B",
            title: "Tư Vấn Kỹ Thuật & Kiến Trúc",
            bestFor:
              "Lãnh đạo doanh nghiệp hoặc đội ngũ kỹ thuật cần định hướng kiến trúc rõ ràng, đánh giá mã nguồn và bảo mật, hoặc xây dựng phạm vi cho dự án trọng điểm.",
            summary:
              "Phân tích chuyên sâu về kiến trúc hệ thống, mô hình dữ liệu, tính khả thi sản phẩm, hiệu năng giao diện và rủi ro triển khai.",
            howItWorks: [
              "Dựa trên kiểm tra trực tiếp mục tiêu, hệ thống và ràng buộc thực tế của bạn",
              "Khuyến nghị bằng văn bản súc tích, dễ nắm bắt cho cả lãnh đạo lẫn kỹ sư",
              "Có thể thực hiện độc lập hoặc chuyển tiếp tự nhiên sang giai đoạn triển khai",
            ],
          },
          {
            id: "long-term-technical-partnership",
            number: "C",
            title: "Đồng Hành Kỹ Thuật Dài Hạn",
            bestFor:
              "Tổ chức sở hữu sản phẩm số đang phát triển liên tục và cần sự chăm sóc nhất quán về kiến trúc, cải tiến đều đặn cùng chuẩn mực kỹ thuật bền vững.",
            summary:
              "Phát triển tính năng mới, tối ưu hiệu năng và định hướng kỹ thuật dài hạn bám sát lộ trình kinh doanh của doanh nghiệp.",
            howItWorks: [
              "Sắp xếp chu kỳ ưu tiên dựa trên phản hồi người dùng và nhu cầu vận hành thật",
              "Giữ vững sự mạch lạc của kiến trúc khi tính năng và dữ liệu mở rộng",
              "Nhịp độ phối hợp thỏa thuận cởi mở theo từng giai đoạn của sản phẩm",
            ],
          },
        ],
      },
    },
    conversation: {
      eyebrow: "05 · Cuộc Trò Chuyện",
      title: "Hãy cùng xây dựng bước tiếp theo.",
      intro:
        "Nếu bạn đang ấp ủ một sản phẩm số, muốn hiện đại hóa hệ thống vận hành, hoặc cần cân nhắc một quyết định kiến trúc quan trọng, hãy bắt đầu bằng một chia sẻ ngắn gọn. Không cần tài liệu đặc tả cầu kỳ ngay từ đầu.",
      plateCaption:
        "Không Gian Trao Đổi — gỗ óc chó uốn cong, vải bouclé màu ngà, bàn đồng và ánh nắng chiều yên tĩnh.",
      plateAlt:
        "Không gian tiếp khách thân mật cạnh hệ kính toàn cảnh viền đồng với hai ghế thư giãn gỗ óc chó bọc vải bouclé màu ngà, bàn tròn đồng và thảm đay dệt tay.",
      shareHeading: "Những thông tin giúp cuộc trao đổi đi thẳng vào trọng tâm",
      shareItems: [
        {
          title: "Bối cảnh doanh nghiệp hoặc sản phẩm",
          detail:
            "Tổ chức của bạn đang hoạt động trong lĩnh vực nào và sản phẩm hướng tới ai.",
        },
        {
          title: "Bài toán cần tháo gỡ",
          detail:
            "Đâu là điểm nghẽn vận hành, trải nghiệm chưa như kỳ vọng hay giới hạn kỹ thuật đang cản trở bạn.",
        },
        {
          title: "Kết quả mong muốn",
          detail:
            "Một kết quả thực sự hữu ích và đáng giá với đội ngũ hay khách hàng của bạn trông như thế nào.",
        },
        {
          title: "Phạm vi, ràng buộc hoặc thời gian dự kiến",
          detail:
            "Hệ thống hiện hữu, mốc thời gian mục tiêu hoặc các điều kiện thực tế cần lưu ý.",
        },
      ],
      channelsHeading: "Kênh liên hệ trực tiếp",
      directEmailLabel: "Email trực tiếp",
      githubLabel: "GitHub — xem công việc kỹ thuật",
      linkedinLabel: "LinkedIn — hồ sơ nghề nghiệp",
      composer: {
        heading: "Chuẩn bị nội dung trao đổi dự án",
        intro:
          "Bạn có thể chọn nhanh nhóm nhu cầu và ghi vài dòng bối cảnh để tạo sẵn bản nháp email ngay trong ứng dụng thư của mình.",
        topicLabel: "Trọng tâm quan tâm",
        topicDefault: "Trao đổi tổng quan về dự án hoặc tư vấn",
        modelLabel: "Hình thức hợp tác dự kiến",
        modelAny: "Cởi mở trao đổi để chọn phương án phù hợp",
        contextLabel: "Bối cảnh & bài toán (không bắt buộc)",
        contextPlaceholder:
          "Mô tả ngắn bối cảnh doanh nghiệp, bài toán bạn muốn giải quyết và kết quả quan trọng nhất...",
        constraintsLabel:
          "Thời gian, hệ thống hiện có hoặc ràng buộc (không bắt buộc)",
        constraintsPlaceholder:
          "Mốc thời gian dự kiến, nền tảng đang dùng, yêu cầu song ngữ hoặc các lưu ý chính...",
        openDraftCta: "Mở bản nháp email",
        copyEmailCta: "Sao chép địa chỉ email",
        copiedEmailFeedback: "Đã sao chép địa chỉ email vào bộ nhớ tạm.",
        copyFailedFeedback:
          "Trình duyệt không cho phép sao chép tự động — bạn có thể sao chép trực tiếp địa chỉ email ở trên.",
        prefilledFromNote:
          "Đã chọn sẵn trọng tâm — bạn có thể điều chỉnh bên dưới:",
        referenceProjectPrefix: "Hồ sơ dự án tham chiếu:",
        disclosure:
          'Studio không gửi tự động hay lưu trữ yêu cầu của bạn trên máy chủ. Khi chọn "Mở bản nháp email", nội dung sẽ được chuyển vào ứng dụng email trên thiết bị của bạn — bạn chủ động rà soát và nhấn gửi trực tiếp tới Billy Tran.',
        noJsNote:
          "Muốn viết trực tiếp? Nhấn vào liên kết email để mở thư mới ngay trong ứng dụng email của bạn.",
        draftSubjectPrefix: "Trao đổi dự án — BILLY Private Studio",
        draftBodyLabels: {
          greeting: "Chào Billy,",
          topic: "Trọng tâm trao đổi",
          model: "Hình thức hợp tác",
          context: "Bối cảnh & bài toán",
          constraints: "Phạm vi, ràng buộc & thời gian",
          closing:
            "Rất mong được trao đổi chi tiết thêm về các bước tiếp theo.",
        },
      },
    },
  },
};

export function getStudioContent(locale: Locale): StudioContent {
  return STUDIO_CONTENT[locale];
}

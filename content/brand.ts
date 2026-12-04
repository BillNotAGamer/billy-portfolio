/**
 * Brand foundations approved by the owner for Phase 06 (DESIGN_DECISIONS.md D49), in both
 * languages. The English sentences are the owner's, verbatim; the Vietnamese renderings and the
 * one-line descriptions of the six capabilities were written for this phase and are proposed to the
 * owner as CMS drafts (lib/cms/brand.ts, `npm run content:propose-brand`), never published silently.
 *
 * Claims: nothing here states clients, outcomes, metrics, employers, years or credentials. The
 * capability lines describe kinds of work; the marketing background is the owner's own statement.
 */
export type BrandText = {
  identity: string;
  tagline: string;
  positioning: string;
  hero: string;
  pillars: [string, string, string];
  statement: string;
  philosophy: string;
  supporting: string;
  cta: string;
  biography: string;
  capabilitiesIntro: string;
  invitation: string;
  capabilities: { title: string; body: string }[];
};

export const BRAND: Record<"en" | "vi", BrandText> = {
  en: {
    identity: "Independent Developer & Technical Consultant",
    tagline: "Worlds, built with purpose.",
    positioning: "Business-minded. Design-conscious. Engineering-driven.",
    hero: "I design and build digital products where business strategy, engineering and exceptional experiences converge.",
    pillars: [
      "Designed with intent.",
      "Engineered with precision.",
      "Built for real value.",
    ],
    statement:
      "I don't just build interfaces. I build the systems behind them.",
    philosophy: "Complexity must earn its place.",
    supporting: "Good design attracts. Good engineering earns trust.",
    cta: "Discuss a project",
    biography:
      "My background in marketing taught me to start with the business and the people it serves. Engineering lets me carry that thinking all the way into the product: its interface, its data and the workflows behind it.",
    capabilitiesIntro:
      "Marketing instinct and engineering discipline, applied together.",
    invitation:
      "Have a product or a system in mind? Tell me what it needs to achieve.",
    capabilities: [
      {
        title: "Creative Development",
        body: "Editorial, interactive and 3D web experiences, from concept to production.",
      },
      {
        title: "Full-stack Engineering",
        body: "Interfaces, APIs and data models built as one dependable product.",
      },
      {
        title: "Software Architecture",
        body: "Structures that keep complex products clear, secure and maintainable.",
      },
      {
        title: "Business Process Engineering",
        body: "Real workflows, roles and records turned into software that people rely on.",
      },
      {
        title: "Security & Infrastructure",
        body: "Authentication, access control, data protection and reliable deployment.",
      },
      {
        title: "AI-assisted Engineering",
        body: "AI tools used with engineering judgement: faster delivery without a lower bar.",
      },
    ],
  },
  vi: {
    identity: "Lập trình viên độc lập & Tư vấn kỹ thuật",
    tagline: "Những thế giới được kiến tạo có chủ đích.",
    positioning: "Tư duy kinh doanh. Nhạy bén thiết kế. Vững vàng kỹ thuật.",
    hero: "Tôi thiết kế và xây dựng sản phẩm số, nơi chiến lược kinh doanh, kỹ thuật và trải nghiệm xuất sắc hội tụ.",
    pillars: [
      "Thiết kế có chủ đích.",
      "Kỹ thuật chính xác.",
      "Tạo ra giá trị thật.",
    ],
    statement:
      "Tôi không chỉ xây dựng giao diện. Tôi xây dựng cả những hệ thống phía sau chúng.",
    philosophy: "Sự phức tạp phải xứng đáng với vị trí của nó.",
    supporting: "Thiết kế tốt thu hút. Kỹ thuật tốt tạo dựng niềm tin.",
    cta: "Trao đổi về dự án",
    biography:
      "Nền tảng marketing dạy tôi bắt đầu từ doanh nghiệp và những người mà doanh nghiệp phục vụ. Kỹ thuật giúp tôi đưa tư duy đó vào tận sản phẩm: giao diện, dữ liệu và những quy trình phía sau.",
    capabilitiesIntro:
      "Trực giác marketing và kỷ luật kỹ thuật, cùng được vận dụng.",
    invitation:
      "Bạn đang hình dung một sản phẩm hay một hệ thống? Hãy cho tôi biết nó cần đạt được điều gì.",
    capabilities: [
      {
        title: "Phát triển sáng tạo",
        body: "Trải nghiệm web giàu tính biên tập, tương tác và 3D, từ ý tưởng đến sản phẩm hoàn thiện.",
      },
      {
        title: "Kỹ thuật full-stack",
        body: "Giao diện, API và mô hình dữ liệu được xây dựng thành một sản phẩm thống nhất, đáng tin cậy.",
      },
      {
        title: "Kiến trúc phần mềm",
        body: "Cấu trúc giúp sản phẩm phức tạp luôn rõ ràng, an toàn và dễ bảo trì.",
      },
      {
        title: "Kỹ thuật quy trình kinh doanh",
        body: "Quy trình, vai trò và dữ liệu vận hành thực tế trở thành phần mềm mà mọi người tin dùng.",
      },
      {
        title: "Bảo mật & Hạ tầng",
        body: "Xác thực, phân quyền, bảo vệ dữ liệu và triển khai ổn định.",
      },
      {
        title: "Kỹ thuật có hỗ trợ AI",
        body: "Công cụ AI được dùng với tư duy kỹ thuật: làm nhanh hơn mà không hạ chuẩn chất lượng.",
      },
    ],
  },
};

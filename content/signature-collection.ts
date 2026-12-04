import type { Locale, Project } from "@/content/portfolio";

/**
 * The Signature Collection (Phase 03): the three works in the Grand Hall, in exhibit order A, B, C.
 * Each text interprets a project through statements already published in its case study; it adds no
 * metric, outcome or architecture.
 */
export type SignatureWork = {
  slug: Project["slug"];
  letter: "A" | "B" | "C";
  title: string;
  /** What the visitor sees. */
  interpretation: string;
  /** How the form relates to the project, from the published case study. */
  connection: string;
};

export type SignatureCollection = {
  works: SignatureWork[];
  projectLabel: string;
  connectionLabel: string;
  disclaimer: string;
};

const collection: Record<Locale, SignatureCollection> = {
  en: {
    projectLabel: "Project",
    connectionLabel: "The work and the software",
    disclaimer:
      "A conceptual artistic interpretation, not a technical diagram.",
    works: [
      {
        slug: "freight-operations",
        letter: "A",
        title: "The Stratified Order",
        interpretation:
          "Four beds of stone and bronze, each hooked over the one beneath. Nothing is merely stacked; everything is held.",
        connection:
          "The platform keeps jobsheets, shipping notes, charges and VAT-related rules as one accountable record path. Here that path is the bright line climbing through every joint, and the bronze bed is the workflow that locks the others together.",
      },
      {
        slug: "hospitality-platform",
        letter: "B",
        title: "The Art of Welcome",
        interpretation:
          "Two leaves of stone lined with bronze open round a lit hollow. They never touch; the way in lies between them.",
        connection:
          "The platform joins two audiences on one relational foundation: guests meeting the brand, the menu and a booking, and staff managing branches, content and availability. One leaf greets, the other shelters.",
      },
      {
        slug: "logistics-client-portal",
        letter: "C",
        title: "The Passage of Clarity",
        interpretation:
          "Three gates, each completed by two angles: one of stone, one of bronze. Glass stands on either hand and the way through stays clear.",
        connection:
          "The portal carries a request through interface, session and API to a result in the visitor's own language. English and Vietnamese are parallel expressions of the same response, as two materials here complete one opening.",
      },
    ],
  },
  vi: {
    projectLabel: "Dự án",
    connectionLabel: "Tác phẩm và phần mềm",
    disclaimer:
      "Diễn giải nghệ thuật mang tính khái niệm, không phải sơ đồ kỹ thuật.",
    works: [
      {
        slug: "freight-operations",
        letter: "A",
        title: "Trật tự Phân tầng",
        interpretation:
          "Bốn tầng đá và đồng, mỗi tầng móc lên tầng bên dưới. Không gì chỉ xếp chồng; tất cả đều được giữ lại.",
        connection:
          "Nền tảng giữ hồ sơ công việc, phiếu vận chuyển, chi phí và quy tắc liên quan đến VAT trong một luồng bản ghi có trách nhiệm. Ở đây, luồng ấy là đường sáng leo qua từng khớp nối, còn tầng đồng là quy trình khóa các tầng khác lại với nhau.",
      },
      {
        slug: "hospitality-platform",
        letter: "B",
        title: "Nghệ thuật Đón tiếp",
        interpretation:
          "Hai phiến đá lót đồng mở ra quanh một khoảng sáng. Chúng không chạm nhau; lối vào nằm ở giữa.",
        connection:
          "Nền tảng nối hai nhóm người dùng trên cùng một nền dữ liệu quan hệ: khách gặp thương hiệu, thực đơn và đặt bàn; nhân viên quản lý chi nhánh, nội dung và khả năng tiếp nhận. Một phiến chào đón, một phiến che chở.",
      },
      {
        slug: "logistics-client-portal",
        letter: "C",
        title: "Lối đi Sáng tỏ",
        interpretation:
          "Ba cổng, mỗi cổng được hoàn thành từ hai góc: một bằng đá, một bằng đồng. Kính đứng hai bên và lối đi luôn thông suốt.",
        connection:
          "Cổng thông tin đưa một yêu cầu qua giao diện, phiên đăng nhập và API đến kết quả bằng ngôn ngữ của người dùng. Tiếng Anh và tiếng Việt là hai cách diễn đạt song song của cùng một phản hồi, như hai vật liệu ở đây cùng hoàn thành một khung mở.",
      },
    ],
  },
};

export const getSignatureCollection = (locale: Locale) => collection[locale];

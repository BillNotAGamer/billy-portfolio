import type { Locale, Project } from "@/content/portfolio";

export type EvidenceAssetId =
  | "freight-operational-plate"
  | "freight-product-media-pending"
  | "hospitality-reservation-study"
  | "hospitality-product-media-pending"
  | "portal-localization-study"
  | "portal-product-media-pending";

export type EvidencePublicationState =
  "approved" | "conceptual" | "pending-review" | "rejected";

export type EvidenceClassification =
  "real-project-media" | "conceptual-editorial-illustration";

type LocalizedEvidenceCopy = {
  label: string;
  title: string;
  caption: string;
  alt: string;
  context?: string;
  transcript?: string;
};

type EvidenceMedia =
  | {
      kind: "image";
      src: string;
      width: number;
      height: number;
      priority?: boolean;
    }
  | {
      kind: "video";
      sources: Array<{ src: string; type: string }>;
      width: number;
      height: number;
      poster?: string;
      captions?: Record<Locale, string>;
    }
  | { kind: "illustration"; aspectRatio: `${number}/${number}` };

type EvidenceAsset = {
  id: EvidenceAssetId;
  projectId: Project["slug"];
  chapter: "experience" | "system" | "evidence";
  classification: EvidenceClassification;
  publication: EvidencePublicationState;
  review: {
    content: "approved" | "pending" | "rejected";
    redaction: "verified" | "not-required" | "pending";
  };
  provenance: {
    source: string;
    rights: string;
  };
  copy: Record<Locale, LocalizedEvidenceCopy>;
  media?: EvidenceMedia;
};

export type PublicEvidenceAsset = Pick<
  EvidenceAsset,
  "id" | "projectId" | "chapter" | "classification" | "publication"
> & {
  copy: LocalizedEvidenceCopy;
  media: EvidenceMedia;
};

const registry: Record<EvidenceAssetId, EvidenceAsset> = {
  "freight-operational-plate": {
    id: "freight-operational-plate",
    projectId: "freight-operations",
    chapter: "evidence",
    classification: "conceptual-editorial-illustration",
    publication: "conceptual",
    review: { content: "approved", redaction: "not-required" },
    provenance: {
      source: "Content audit §§6.1 and 15.4; Phase 0 evidence register §6.A",
      rights: "Original Phase 1.2 editorial illustration",
    },
    copy: {
      en: {
        label: "Conceptual operational plate",
        title: "Action → workflow → record → trust",
        caption:
          "An editorial model of the documented relationship between a visible task, workflow rules, connected records, and role boundaries—not a production screen or literal event trace.",
        alt: "Layered conceptual diagram connecting a freight task to workflow rules, relational records, role visibility, and evidence boundaries.",
        context: "Explanatory model",
      },
      vi: {
        label: "Bản minh họa vận hành khái niệm",
        title: "Thao tác → quy trình → bản ghi → tin cậy",
        caption:
          "Mô hình biên tập về mối quan hệ giữa tác vụ hiển thị, quy tắc quy trình, bản ghi liên kết và ranh giới vai trò—không phải màn hình thực tế hay dấu vết sự kiện theo nghĩa đen.",
        alt: "Sơ đồ lớp khái niệm kết nối tác vụ vận tải với quy tắc quy trình, bản ghi quan hệ, hiển thị theo vai trò và ranh giới bằng chứng.",
        context: "Mô hình giải thích",
      },
    },
    media: { kind: "illustration", aspectRatio: "16/9" },
  },
  "freight-product-media-pending": {
    id: "freight-product-media-pending",
    projectId: "freight-operations",
    chapter: "experience",
    classification: "real-project-media",
    publication: "pending-review",
    review: { content: "pending", redaction: "pending" },
    provenance: {
      source: "Owner-supplied project media required",
      rights: "Not yet established",
    },
    copy: {
      en: {
        label: "Product media",
        title: "Freight workspace",
        caption: "Reserved for owner-approved and redaction-verified media.",
        alt: "Freight workspace product view.",
      },
      vi: {
        label: "Media sản phẩm",
        title: "Không gian vận hành freight",
        caption: "Dành cho media được chủ sở hữu duyệt và xác minh redaction.",
        alt: "Giao diện sản phẩm cho không gian vận hành freight.",
      },
    },
  },
  "hospitality-reservation-study": {
    id: "hospitality-reservation-study",
    projectId: "hospitality-platform",
    chapter: "evidence",
    classification: "conceptual-editorial-illustration",
    publication: "conceptual",
    review: { content: "approved", redaction: "not-required" },
    provenance: {
      source: "Content audit §§6.2 and 15.4; Phase 0 evidence register §6.B",
      rights: "Original Phase 1.2 editorial illustration",
    },
    copy: {
      en: {
        label: "Conceptual reservation study",
        title: "Intent → availability → operating outcome",
        caption:
          "A fictionalized study of the documented relationship between guest intent, operating constraints, and a staff-facing outcome—not an exact booking algorithm or production screen.",
        alt: "Conceptual hospitality diagram linking guest booking intent to branch availability rules and a staff-facing outcome.",
        context: "Fictionalized state study",
      },
      vi: {
        label: "Nghiên cứu đặt bàn khái niệm",
        title: "Ý định → khả năng tiếp nhận → kết quả vận hành",
        caption:
          "Nghiên cứu hư cấu hóa về mối quan hệ giữa ý định của khách, ràng buộc vận hành và kết quả phía nhân viên—không phải thuật toán đặt bàn chính xác hay màn hình thực tế.",
        alt: "Sơ đồ khái niệm về dịch vụ nhà hàng, kết nối ý định đặt bàn với quy tắc tiếp nhận theo chi nhánh và kết quả phía nhân viên.",
        context: "Nghiên cứu trạng thái hư cấu hóa",
      },
    },
    media: { kind: "illustration", aspectRatio: "16/9" },
  },
  "hospitality-product-media-pending": {
    id: "hospitality-product-media-pending",
    projectId: "hospitality-platform",
    chapter: "experience",
    classification: "real-project-media",
    publication: "pending-review",
    review: { content: "pending", redaction: "pending" },
    provenance: {
      source: "Owner-supplied project media required",
      rights: "Not yet established",
    },
    copy: {
      en: {
        label: "Product media",
        title: "Hospitality experience",
        caption: "Reserved for owner-approved and redaction-verified media.",
        alt: "Hospitality platform product view.",
      },
      vi: {
        label: "Media sản phẩm",
        title: "Trải nghiệm hospitality",
        caption: "Dành cho media được chủ sở hữu duyệt và xác minh redaction.",
        alt: "Giao diện sản phẩm cho nền tảng hospitality.",
      },
    },
  },
  "portal-localization-study": {
    id: "portal-localization-study",
    projectId: "logistics-client-portal",
    chapter: "evidence",
    classification: "conceptual-editorial-illustration",
    publication: "conceptual",
    review: { content: "approved", redaction: "not-required" },
    provenance: {
      source: "Content audit §§6.3 and 15.4; Phase 0 evidence register §6.C",
      rights: "Original Phase 1.2 editorial illustration",
    },
    copy: {
      en: {
        label: "Fictionalized localization study",
        title: "Request → API boundary → localized state",
        caption:
          "A sanitized study of the documented frontend responsibilities. Labels and states are fictional; no production payload, endpoint, token, or customer record is shown.",
        alt: "Conceptual bilingual portal flow showing a user request, interface state, REST API boundary, and localized output.",
        context: "Sanitized demonstration",
      },
      vi: {
        label: "Nghiên cứu bản địa hóa hư cấu",
        title: "Yêu cầu → ranh giới API → trạng thái đã bản địa hóa",
        caption:
          "Nghiên cứu đã làm sạch về trách nhiệm giao diện. Nhãn và trạng thái là hư cấu; không hiển thị dữ liệu tải, điểm cuối, token hay bản ghi khách hàng thực tế.",
        alt: "Luồng cổng thông tin song ngữ khái niệm cho thấy yêu cầu người dùng, trạng thái giao diện, ranh giới REST API và kết quả đã bản địa hóa.",
        context: "Minh họa đã làm sạch",
      },
    },
    media: { kind: "illustration", aspectRatio: "16/9" },
  },
  "portal-product-media-pending": {
    id: "portal-product-media-pending",
    projectId: "logistics-client-portal",
    chapter: "experience",
    classification: "real-project-media",
    publication: "pending-review",
    review: { content: "pending", redaction: "pending" },
    provenance: {
      source: "Owner-supplied project media required",
      rights: "Not yet established",
    },
    copy: {
      en: {
        label: "Product media",
        title: "Bilingual client portal",
        caption: "Reserved for owner-approved and redaction-verified media.",
        alt: "Bilingual logistics client portal product view.",
      },
      vi: {
        label: "Media sản phẩm",
        title: "Cổng khách hàng song ngữ",
        caption: "Dành cho media được chủ sở hữu duyệt và xác minh redaction.",
        alt: "Giao diện sản phẩm cho cổng khách hàng logistics song ngữ.",
      },
    },
  },
};

function isPublishable(asset: EvidenceAsset) {
  if (!asset.media) return false;
  if (asset.publication === "approved") {
    return (
      asset.review.content === "approved" &&
      (asset.review.redaction === "verified" ||
        asset.review.redaction === "not-required")
    );
  }
  return (
    asset.publication === "conceptual" &&
    asset.classification === "conceptual-editorial-illustration" &&
    asset.review.content === "approved"
  );
}

function toPublicAsset(
  asset: EvidenceAsset,
  locale: Locale,
): PublicEvidenceAsset | undefined {
  if (!isPublishable(asset) || !asset.media) return undefined;
  return {
    id: asset.id,
    projectId: asset.projectId,
    chapter: asset.chapter,
    classification: asset.classification,
    publication: asset.publication,
    copy: asset.copy[locale],
    media: asset.media,
  };
}

export function getPublicEvidenceById(id: EvidenceAssetId, locale: Locale) {
  return toPublicAsset(registry[id], locale);
}

export function getPublicProjectEvidence(
  projectId: Project["slug"],
  locale: Locale,
) {
  return Object.values(registry)
    .filter((asset) => asset.projectId === projectId)
    .map((asset) => toPublicAsset(asset, locale))
    .filter((asset): asset is PublicEvidenceAsset => Boolean(asset));
}

export function getEvidenceAuditSnapshot() {
  return Object.values(registry).map((asset) => ({
    id: asset.id,
    projectId: asset.projectId,
    classification: asset.classification,
    publication: asset.publication,
    contentReview: asset.review.content,
    redactionReview: asset.review.redaction,
    hasMedia: Boolean(asset.media),
  }));
}

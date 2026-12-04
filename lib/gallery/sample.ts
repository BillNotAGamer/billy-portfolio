import type { Locale } from "../../content/portfolio";
import {
  BAY_IDS,
  type GalleryMediaRecord,
  type GalleryRecord,
  type GallerySource,
  type GalleryTranslation,
  type GalleryWorkRecord,
} from "./contract";
import { localRecord, localSource } from "./local";

/**
 * Stand-in records for reviewing and testing the gallery at other sizes (BILLY_GALLERY_SOURCE =
 * "sample:<count>"). They say what they are, claim nothing, and are never used unless asked for.
 * Their pictures are the museum's own material scans; one cannot be loaded and one record has no
 * picture at all.
 */
const TEXT: Record<Locale, (n: string) => GalleryTranslation> = {
  en: (n) => ({
    title: `Sample record ${n}`,
    category: "Presentation sample",
    summary:
      "A stand-in record used to review the exhibition print. It does not describe a project.",
    role: "Not a project",
    detail: {
      context: "This text shows where the business context is read.",
      challenge: ["First challenge line.", "Second challenge line."],
      solution: ["This text shows where the technical solution is read."],
      capabilities: ["First capability line.", "Second capability line."],
      architecture: [
        { title: "Sample decision", body: "One architectural decision." },
      ],
      infrastructure: ["Sample infrastructure line."],
      limits: "Sample data: nothing here is a claim about real work.",
    },
  }),
  vi: (n) => ({
    title: `Bản ghi mẫu ${n}`,
    category: "Mẫu trình bày",
    summary:
      "Bản ghi thay thế dùng để xem bản in trưng bày. Bản ghi này không mô tả dự án nào.",
    role: "Không phải dự án",
    detail: {
      context: "Đoạn này cho thấy vị trí của bối cảnh kinh doanh.",
      challenge: ["Dòng thách thức thứ nhất.", "Dòng thách thức thứ hai."],
      solution: ["Đoạn này cho thấy vị trí của giải pháp kỹ thuật."],
      capabilities: ["Dòng tính năng thứ nhất.", "Dòng tính năng thứ hai."],
      architecture: [
        { title: "Quyết định mẫu", body: "Một quyết định kiến trúc." },
      ],
      infrastructure: ["Dòng hạ tầng mẫu."],
      limits: "Dữ liệu mẫu: không có nội dung nào nói về công việc thực tế.",
    },
  }),
};

const SCANS = [
  ["stone", 1536],
  ["oxide", 1024],
  ["bronze", 768],
  ["floor", 1024],
  ["boulder", 1024],
] as const;

function sampleMedia(i: number): GalleryMediaRecord[] {
  if (i % 7 === 2) return []; // no picture
  const [name, size] = SCANS[i % SCANS.length];
  const path =
    i % 7 === 4
      ? "/museum/architecture/tex/not-there.webp" // cannot be loaded
      : `/museum/architecture/tex/${name}_c.webp`;
  return [
    {
      id: `sample-${i}`,
      classification: "real-project-media",
      publication: "approved",
      review: { content: "approved", redaction: "not-required" },
      asset: {
        kind: "raster",
        provider: "local",
        path,
        width: size,
        height: size,
      },
      copy: {
        en: {
          label: "Sample picture",
          title: "Material scan",
          alt: "A material scan of the museum standing in for a project picture.",
          caption: "Sample picture, not a project.",
        },
        vi: {
          label: "Hình mẫu",
          title: "Bản quét vật liệu",
          alt: "Bản quét vật liệu của bảo tàng thay cho hình ảnh dự án.",
          caption: "Hình mẫu, không phải dự án.",
        },
      },
    },
  ];
}

export function sampleRecord(count: number): GalleryRecord {
  const works = localRecord().works.slice(0, count);
  for (let i = works.length; i < count; i++) {
    const n = String(i + 1).padStart(2, "0");
    works.push({
      id: `sample-${n}`,
      slug: `sample-${n}`,
      publication: { en: "published", vi: "published" },
      translations: { en: TEXT.en(n), vi: TEXT.vi(n) },
      technologies: ["Sample A", "Sample B"],
      year: null,
      websiteUrl: null,
      hasCaseStudy: false,
      media: sampleMedia(i),
      sample: true,
    } satisfies GalleryWorkRecord);
  }
  return {
    version: 1,
    works,
    placements: works
      .slice(0, BAY_IDS.length)
      .map((w, i) => ({ bay: BAY_IDS[i], workId: w.id })),
  };
}

export const sampleSource = (count: number): GallerySource => ({
  read: async () => sampleRecord(count),
  variants: localSource.variants,
});

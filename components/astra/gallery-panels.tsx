"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  bayNumber,
  type BayId,
  type GalleryView,
  type GalleryWork,
} from "@/lib/gallery/contract";
import type { PrintLabels } from "./exhibition-print";
import s from "./gallery.module.css";

/** The Gallery Wing's words around the 3D artwork: the index of bays, the caption, the details. */
export type GalleryCopy = PrintLabels & {
  heading: string;
  intro: string;
  index: string;
  bay: string;
  onView: string;
  free: (n: number, total: number) => string;
  empty: string;
  openDetails: string;
  closeDetails: string;
  back: string;
  context: string;
  challenge: string;
  solution: string;
  capabilities: string;
  engineering: string;
  stack: string;
  architecture: string;
  infrastructure: string;
  outcome: string;
  evidence: string;
  conceptual: string;
  website: string;
  caseStudy: string;
};

const copy: Record<GalleryView["locale"], GalleryCopy> = {
  en: {
    heading: "Selected projects, bay by bay.",
    intro: "Walk the corridor, or step up to a work.",
    index: "Projects on view",
    bay: "Bay",
    onView: "On view in the Gallery Wing, bay",
    free: (n, total) =>
      `${n} of ${total} bays ${n === 1 ? "is" : "are"} reserved for future work.`,
    empty: "The bays are being prepared. The archive remains open.",
    openDetails: "Project Details",
    closeDetails: "Close Details",
    back: "Back to Gallery",
    context: "Context",
    challenge: "Challenge",
    solution: "Solution",
    capabilities: "Delivered capabilities",
    engineering: "Engineering",
    stack: "Technology stack",
    architecture: "System architecture",
    infrastructure: "Infrastructure and optimization",
    outcome: "Outcome",
    evidence: "Evidence",
    conceptual: "Conceptual illustration, not a product screenshot.",
    website: "Public website",
    caseStudy: "Read the case study",
    role: "Role & scope",
    year: "Year",
    imagePending: "Image in preparation",
    reserved: "Reserved for a future work",
    sample: "Sample record",
  },
  vi: {
    heading: "Dự án chọn lọc, từng gian một.",
    intro: "Đi dọc hành lang, hoặc bước đến trước một tác phẩm.",
    index: "Dự án đang trưng bày",
    bay: "Gian",
    onView: "Đang trưng bày tại Cánh trưng bày, gian",
    free: (n, total) => `${n} trên ${total} gian dành cho dự án tiếp theo.`,
    empty: "Các gian đang được chuẩn bị. Kho hồ sơ vẫn mở.",
    openDetails: "Chi tiết dự án",
    closeDetails: "Đóng chi tiết",
    back: "Trở lại hành lang",
    context: "Bối cảnh",
    challenge: "Thách thức",
    solution: "Giải pháp",
    capabilities: "Tính năng đã triển khai",
    engineering: "Kỹ thuật",
    stack: "Công nghệ",
    architecture: "Kiến trúc hệ thống",
    infrastructure: "Hạ tầng và tối ưu",
    outcome: "Kết quả",
    evidence: "Bằng chứng",
    conceptual: "Minh họa khái niệm, không phải ảnh chụp sản phẩm.",
    website: "Trang công khai",
    caseStudy: "Đọc hồ sơ dự án",
    role: "Vai trò & phạm vi",
    year: "Năm",
    imagePending: "Hình ảnh đang chuẩn bị",
    reserved: "Dành cho dự án tiếp theo",
    sample: "Bản ghi mẫu",
  },
};
export const galleryCopy = (locale: GalleryView["locale"]) => copy[locale];

/** Every occupied bay as a control: the way in for keyboards, touch and assistive technology. */
export function GalleryIndex({
  view,
  hovered,
  onSelect,
  onAttend,
}: {
  view: GalleryView;
  hovered: BayId | null;
  onSelect: (bay: BayId, from: HTMLElement) => void;
  onAttend: (bay: BayId | null) => void;
}) {
  const c = copy[view.locale];
  const shown = view.bays.flatMap(({ id, slug }) => {
    const work = view.works.find((w) => w.slug === slug);
    return work ? [{ id, work }] : [];
  });
  const free = view.bays.length - shown.length;
  if (!shown.length) return <p className={s.free}>{c.empty}</p>;
  return (
    <div className={s.index}>
      <ul aria-label={c.index} data-count={shown.length}>
        {shown.map(({ id, work }) => (
          <li key={id}>
            <button
              data-bay={id}
              data-hover={hovered === id || undefined}
              onClick={(e) => onSelect(id, e.currentTarget)}
              onFocus={(e) => {
                if (e.currentTarget.matches(":focus-visible")) onAttend(id);
              }}
              onBlur={() => onAttend(null)}
              onPointerEnter={(e) => {
                if (e.pointerType !== "touch") onAttend(id);
              }}
              onPointerLeave={() => onAttend(null)}
            >
              <span>{bayNumber(id)}</span>
              <span>
                {work.title} <small>{work.category}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {free ? <p className={s.free}>{c.free(free, view.bays.length)}</p> : null}
    </div>
  );
}

type Heading = "h3" | "h4";
function Group({
  as: H,
  title,
  children,
}: {
  as: Heading;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <H className={s.group}>{title}</H>
      {children}
    </>
  );
}
/** A named part within one chapter of the story (Engineering: stack, architecture...). */
function Part({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <p className={s.part}>{title}</p>
      {children}
    </>
  );
}
const List = ({ items }: { items: string[] }) => (
  <ul>
    {items.map((t) => (
      <li key={t}>{t}</li>
    ))}
  </ul>
);

export function DetailsLeft({
  work,
  locale,
  as,
}: {
  work: GalleryWork;
  locale: GalleryView["locale"];
  as: Heading;
}) {
  const c = copy[locale],
    d = work.detail;
  return (
    <>
      <Group as={as} title={c.context}>
        <p>{d.context}</p>
      </Group>
      {d.challenge.length ? (
        <Group as={as} title={c.challenge}>
          <List items={d.challenge} />
        </Group>
      ) : null}
      {d.solution.length || d.capabilities.length ? (
        <Group as={as} title={c.solution}>
          {d.solution.map((t) => (
            <p key={t}>{t}</p>
          ))}
          {d.capabilities.length ? (
            <Part title={c.capabilities}>
              <List items={d.capabilities} />
            </Part>
          ) : null}
        </Group>
      ) : null}
    </>
  );
}

export function DetailsRight({
  work,
  locale,
  as,
  links = true,
}: {
  work: GalleryWork;
  locale: GalleryView["locale"];
  as: Heading;
  links?: boolean;
}) {
  const c = copy[locale],
    d = work.detail;
  const engineering =
    work.technologies.length > 0 ||
    d.architecture.length > 0 ||
    d.infrastructure.length > 0;
  return (
    <>
      {engineering ? (
        <Group as={as} title={c.engineering}>
          {work.technologies.length ? (
            <Part title={c.stack}>
              <ul className={s.stack}>
                {work.technologies.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </Part>
          ) : null}
          {d.architecture.length ? (
            <Part title={c.architecture}>
              <dl>
                {d.architecture.map((a) => (
                  <div key={a.title}>
                    <dt>{a.title}</dt>
                    <dd>{a.body}</dd>
                  </div>
                ))}
              </dl>
            </Part>
          ) : null}
          {d.infrastructure.length ? (
            <Part title={c.infrastructure}>
              <List items={d.infrastructure} />
            </Part>
          ) : null}
        </Group>
      ) : null}
      {/* Only what the published record states; no outcome is invented. */}
      {d.limits ? (
        <Group as={as} title={c.outcome}>
          <p className={s.limits}>{d.limits}</p>
        </Group>
      ) : null}
      {work.image || work.websiteUrl || (links && work.caseStudyHref) ? (
        <Group as={as} title={c.evidence}>
          {work.image ? (
            <p className={s.evidence}>
              <span>{work.image.label}.</span> {work.image.caption}
              <span className="sr-only"> {work.image.alt}</span>
              {work.image.conceptual ? <em> {c.conceptual}</em> : null}
            </p>
          ) : null}
          {work.websiteUrl ? (
            <Part title={c.website}>
              <p>
                <a href={work.websiteUrl} rel="noreferrer" target="_blank">
                  {new URL(work.websiteUrl).host} ↗
                </a>
              </p>
            </Part>
          ) : null}
          {links && work.caseStudyHref ? (
            <p className={s.case}>
              <Link href={work.caseStudyHref}>{c.caseStudy} ↗</Link>
            </p>
          ) : null}
        </Group>
      ) : null}
    </>
  );
}

/** What the print says, as text: for the visitor standing before it and for everyone else. */
export function PrintFacts({
  work,
  locale,
}: {
  work: GalleryWork;
  locale: GalleryView["locale"];
}) {
  const c = copy[locale];
  return (
    <dl className={s.facts}>
      {work.year ? (
        <div>
          <dt>{c.year}</dt>
          <dd>{work.year}</dd>
        </div>
      ) : null}
      {work.role ? (
        <div>
          <dt>{c.role}</dt>
          <dd>{work.role}</dd>
        </div>
      ) : null}
    </dl>
  );
}

/** Standing before one work. The artwork itself stays in the museum, between these words. */
export function ExhibitView({
  bay,
  work,
  locale,
  details,
  onDetails,
  onBack,
}: {
  bay: BayId;
  work: GalleryWork;
  locale: GalleryView["locale"];
  details: boolean;
  onDetails: (open: boolean) => void;
  onBack: () => void;
}) {
  const c = copy[locale];
  const title = useRef<HTMLHeadingElement>(null),
    toggle = useRef<HTMLButtonElement>(null),
    opened = useRef(false);
  // The reader follows: to the work's name on arrival and on opening, back to the control on closing.
  useEffect(() => {
    if (opened.current && !details)
      toggle.current?.focus({ preventScroll: true });
    else title.current?.focus({ preventScroll: true });
    opened.current = details;
  }, [bay, details]);
  const heading = (
    <>
      <p className={s.eyebrow}>
        {c.bay} {bayNumber(bay)} · {work.category}
        {work.sample ? ` · ${c.sample}` : ""}
      </p>
      <h2 id="exhibit-title" ref={title} tabIndex={-1}>
        {work.title}
      </h2>
    </>
  );
  return (
    <section
      className={s.view}
      aria-labelledby="exhibit-title"
      data-exhibit={bay}
      data-mode={details ? "details" : "art"}
    >
      {details ? (
        <div className={s.sheet} id="project-details">
          <div
            className={s.panel + " " + s.left}
            role="region"
            aria-label={`${c.context}, ${c.challenge}, ${c.solution}`}
            tabIndex={0}
          >
            {heading}
            <DetailsLeft work={work} locale={locale} as="h3" />
          </div>
          <div
            className={s.panel + " " + s.right}
            role="region"
            aria-label={`${c.engineering}, ${c.outcome}, ${c.evidence}`}
            tabIndex={0}
          >
            <DetailsRight work={work} locale={locale} as="h3" />
          </div>
        </div>
      ) : (
        <div className={s.caption}>
          <div>{heading}</div>
          <div>
            <p>{work.summary}</p>
            <PrintFacts work={work} locale={locale} />
          </div>
          <div>
            {work.image ? (
              <p className={s.picture}>
                <span>{work.image.label}.</span> {work.image.caption}
                <span className="sr-only"> {work.image.alt}</span>
              </p>
            ) : (
              <p className={s.picture}>{c.imagePending}</p>
            )}
          </div>
        </div>
      )}
      <div className={s.actions}>
        <button
          ref={toggle}
          aria-expanded={details}
          aria-controls={details ? "project-details" : undefined}
          onClick={() => onDetails(!details)}
        >
          {details ? c.closeDetails : c.openDetails}
        </button>
        <button onClick={onBack}>{c.back}</button>
      </div>
    </section>
  );
}

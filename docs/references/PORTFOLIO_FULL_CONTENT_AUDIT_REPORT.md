# PORTFOLIO FULL CONTENT DISCOVERY, EXTRACTION & MIGRATION INTELLIGENCE REPORT

**Document ID:** `AUDIT-REP-2026-11-01-BILLYTRAN-PORTFOLIO`  
**Classification:** READ-ONLY CONTENT ARCHAEOLOGY & EXTRACTION AUDIT  
**Target Repository:** `F:\Coding\Web development\Personal Portfolio\billytran-portfolio`  
**Auditor Role:** Senior Software Archaeologist, Content Systems Analyst, and Technical Documentation Engineer  
**Date of Audit:** 2026-11-01  
**Git Branch & HEAD:** `main` @ `90d0fb4` ("fix(hero): let the availability line sit on one line")  
**Initial Working Tree Status:** Clean (`nothing to commit, working tree clean`)  
**Output Report File:** `PORTFOLIO_FULL_CONTENT_AUDIT_REPORT.md` (Repository Root)

---

## 01. EXECUTIVE SUMMARY

### 1.1 Confirmed Repository Identity
The repository located at `F:\Coding\Web development\Personal Portfolio\billytran-portfolio` has been definitively verified as the official legacy personal portfolio codebase of **Billy Tran** (Vietnamese legal name: Bảo Trần), a Software Engineer and Fullstack Web Developer. 

The repository's manifest (`package.json`), documentation (`docs/`), data models (`data/portfolio.ts`), routing structure (`app/`), and git history unanimously corroborate that this is a dedicated, production-grade bilingual web portfolio built to market Billy Tran's software engineering services, showcase real-world production projects, and provide client inquiry intake.

### 1.2 Workspace Verification Metadata
* **Absolute Workspace Path:** `F:\Coding\Web development\Personal Portfolio\billytran-portfolio`
* **Project Name in Manifest:** `billytran-portfolio` (version `0.1.0`, private)
* **Active Git Branch:** `main`
* **Head Commit Hash:** `90d0fb427845f7c320d77102e35a39fb5f64f2e9`
* **Head Commit Message:** `fix(hero): let the availability line sit on one line`
* **Working Tree State at Audit Start:** Clean (0 uncommitted changes, 0 staged changes, 6 untracked/ignored directories: `.env.local`, `.next/`, `docs/`, `next-env.d.ts`, `node_modules/`, `tsconfig.tsbuildinfo`).

### 1.3 Framework & High-Level Architecture
The application represents an advanced, highly optimized modern web application running on:
* **Core Framework:** Next.js `16.4.3` utilizing the App Router architecture with static export pre-rendering (`dynamicParams = false`, `generateStaticParams`).
* **UI Runtime:** React `19.2.4` and React-DOM `19.2.4`.
* **Language & Tooling:** TypeScript `5.x` configured in strict mode (`strict: true`), ESLint `9.x` with Flat Config (`eslint-config-next/core-web-vitals` & `eslint-config-next/typescript`).
* **Styling Engine:** Tailwind CSS `4.x` with `@tailwindcss/postcss` and CSS-first `@theme inline` design tokens defined in `app/globals.css`.
* **3D Visual Subsystem:** Three.js `0.186.1`, `@react-three/fiber` `9.8.2`, and `@react-three/drei` `10.7.9`, powering a procedural glass-and-chrome "B" monogram hero mark with tier-based progressive enhancement.
* **Animation & Motion Subsystem:** GSAP `3.15.0` (with ScrollTrigger and SplitText), Lenis `1.3.27` smooth scrolling runtime, CSS-driven scroll reveals with zero-JS fallback, and spring physics.
* **Backend Communication & Mailer:** Node.js App Router API route (`POST /api/contact`) powered by Nodemailer `9.1.1` and Gmail SMTP with rate limiting and bot honeypots.

### 1.4 Content Sources & Architecture Summary
All primary portfolio copy, metadata, and case study documentation are centralized in a single typed TypeScript data dictionary:
* **Primary Content Store:** `data/portfolio.ts` (1,575 lines), exporting `portfolioContent: Record<Locale, PortfolioData>` alongside lookup helpers (`getPortfolioData`, `getProjectBySlug`, `getProjectRouteParams`).
* **Auxiliary Content Sources:** 
  * `components/ui/hero-orbit.tsx`: Contains 3 hardcoded badge cards ("Architecture", "Interface Craft", "Mobile Delivery").
  * `components/ui/signature-sprite.tsx`: Contains SVG vector definition data for the signature monogram glyph and blueprint graphic.
  * `app/[locale]/layout.tsx` & `app/[locale]/projects/[slug]/page.tsx`: Contain localized UI labels, skip-link text, and section heading fallback labels.
  * `app/api/contact/route.ts` & `lib/contact-form.ts`: Contain form validation boundaries, email notification templates, and SMTP configuration fallbacks.
  * `docs/`: Contains 11 audit and release reports (`PORTFOLIO_R0` through `PORTFOLIO_R7`), including initial research logs and project extraction records.

### 1.5 Quantitative Metric Overview
* **Pages / Routes Discovered:** 8 total user-facing page views (2 localized homepage variants + 6 localized project detail views), plus 1 root redirect (`/` $\rightarrow$ `/en`), 1 serverless API endpoint (`POST /api/contact`), and 2 metadata endpoints (`/robots.txt`, `/sitemap.xml`).
* **Projects Discovered:** 3 active production projects (UniWave Go Freight, Truyền Thuyết Champong Brand Portal, UniWave Customer Portal) + 3 archived/historical placeholder projects (Frame Commerce, Pulseboard, Northstar Mobile).
* **Skills & Capabilities Identified:** 36 structured tech stack items across 6 categories, plus 4 high-level engineering pillars, 4 journey milestone specializations, 4 commercial service offerings, and 7 project tags.
* **Relevant Media Assets Inventoried:** 29 binary assets on disk (1 `favicon.ico` + 28 PNG audit capture screenshots), 2 inline SVG vector symbols, 0 external image assets in web routes (all `project.images` arrays are empty `[]`).
* **Supported Languages:** 2 languages — English (`en`, default) and Vietnamese (`vi`).
* **Extraction Coverage:** 100% of all content-bearing files in the repository have been inspected, extracted, and cross-referenced.

### 1.6 Critical Limitations for Future Architecture
1. **Zero Project Screenshots:** Neither `public/` nor any web assets directory contains project screenshots or imagery. The existing repository relies entirely on procedural 3D graphics, vector SVG blueprints, and CSS gradients.
2. **Contact-Gated Demonstrations:** All project links for "Live Preview" and "Source Code" point internally to `#contact` ("Discuss Demo" / "Source on request") because the underlying systems are either proprietary commercial client software or require authenticated access.
3. **Client Confidentiality Clearances:** Project titles and client branding ("UniWave", "Truyền Thuyết Champong", "KIG Holding VN") require formal client confirmation before public unauthenticated launch on a new domain.
4. **No Resume Document:** No CV or Resume PDF exists within the codebase.

---

## 02. REPOSITORY & CONTENT ARCHITECTURE

### 2.1 File System Map of Content-Bearing Paths
The repository maintains a clean separation between content data, presentation components, animation libraries, and documentation:

```
billytran-portfolio/
├── app/
│   ├── [locale]/
│   │   ├── layout.tsx                     # Top-level HTML shell, SEO metadataBase, lang attributes
│   │   ├── page.tsx                       # Homepage router: mounts 7 chronological sections + header + footer
│   │   └── projects/[slug]/page.tsx       # Dedicated Project Detail Case Study page template (476 lines)
│   ├── api/contact/route.ts               # Contact intake endpoint: validation, rate limiting, SMTP emailing
│   ├── favicon.ico                        # 25.9 KB multi-resolution favicon asset
│   ├── globals.css                        # Design tokens, color palettes, typography, reveal styles
│   ├── robots.ts                          # Dynamic Robots.txt generator
│   └── sitemap.ts                         # Dynamic XML sitemap generator with priority & frequency
├── components/
│   ├── sections/                          # Page-level macro sections (Server Components except contact-form)
│   │   ├── site-header.tsx                # Brand logo, desktop/mobile navigation, availability pill, language switch
│   │   ├── hero-section.tsx               # Hero headlines, intro copy, CTA buttons, metrics, orbit integration
│   │   ├── about-section.tsx              # Narrative bio, 4 core philosophy pillars, professional roles
│   │   ├── tech-stack-section.tsx         # 6 categorized technology cards with tool counts
│   │   ├── featured-projects-section.tsx  # Project showcase cards linking to case studies and demo dialogues
│   │   ├── journey-section.tsx            # Chronological career trajectory and technical evolution
│   │   ├── services-section.tsx           # Commercial service offerings and deliverable scopes
│   │   ├── contact-section.tsx            # Direct email links, social handles, and contact form wrapper
│   │   ├── contact-form.tsx               # Interactive client-side contact form with validation and state
│   │   └── footer.tsx                     # Copyright, brand statement, role line, footer navigation
│   ├── three/                             # 3D WebGL scene and canvas gateway
│   │   ├── hero-mark.tsx                  # Client-side progressive enhancement gate (WebGL/tier/idle check)
│   │   └── hero-mark-scene.tsx            # R3F Canvas, lighting, materials, and procedural particle motes
│   └── ui/                                # Atomic design primitives
│       ├── hero-orbit.tsx                 # Interactive 3D orbit stage with hardcoded floating feature badges
│       ├── language-switcher.tsx          # Client-side locale toggler preserving hash anchors
│       ├── signature-blueprint.tsx        # Vector SVG blueprint background graphic
│       ├── signature-glyph.tsx            # Monogram glyph component
│       ├── signature-sprite.tsx           # Inline SVG sprite sheet defining symbols #signature-glyph and #signature-blueprint
│       └── ...
├── data/
│   └── portfolio.ts                       # CANONICAL CONTENT STORE (1,575 lines): all copy for 'en' and 'vi'
├── docs/                                  # Internal engineering audit reports and historical milestones
│   ├── PORTFOLIO_R0_DEEP_AUDIT_REPORT.md  # Deep audit of initial state & placeholder identification
│   ├── PORTFOLIO_R1_REAL_PROJECTS_AUDIT_REPORT.md # Evidence audit of Billy Tran's real-world client projects
│   ├── PORTFOLIO_R7_PROJECT_DETAIL_PAGES_REPORT.md # Documentation of static case study page rollout
│   └── audit/                             # Phase-by-phase test captures and screenshots (28 PNG files)
├── lib/
│   ├── contact-form.ts                    # Shared form limits, zod-like sanitization, and regex patterns
│   ├── locales.ts                         # Locales definition (['en', 'vi']), defaultLocale ('en')
│   ├── routes.ts                          # Locale-aware URL helpers (getProjectPath, resolveLocalizedHref)
│   └── site-url.ts                        # Site URL resolution order (NEXT_PUBLIC_SITE_URL -> Vercel -> localhost)
├── scripts/
│   └── check-contact-env.mjs              # Node.js preflight script verifying SMTP environment variables
├── .env.example                           # Template defining SMTP_* variables and NEXT_PUBLIC_SITE_URL
├── next.config.ts                         # Root redirect configuration ('/' -> '/en')
└── package.json                           # Dependency declarations and build scripts
```

### 2.2 Content Storage and Delivery Architecture
1. **Content Repository:** The application does NOT use an external headless CMS (such as Sanity, Strapi, or Contentful), nor does it consume markdown files at runtime. All text is modeled as a strongly typed TypeScript constant `portfolioContent` in `data/portfolio.ts`.
2. **Internationalization Routing:** Multi-language routing is implemented natively without third-party frameworks like `next-intl` or `i18next`. Next.js dynamic routing path segments `app/[locale]/...` capture `en` or `vi`. The root path `/` performs a 307 temporary redirect to `/en` via `next.config.ts:L4-L12`.
3. **Data Hydration Pipeline:**
   * Server Components invoke `getPortfolioData(locale)` to retrieve the requested language tree at build time.
   * Static generation is enforced through `generateStaticParams()` in `app/[locale]/page.tsx` and `app/[locale]/projects/[slug]/page.tsx`.
   * Client Components (`ContactForm`, `LanguageSwitcher`, `HeroOrbit`) receive localized sub-trees as serializable props.

---

## 03. COMPLETE PERSONAL IDENTITY PROFILE

### 3.1 Personal & Professional Identity Attributes
* **Displayed Full Name:** Billy Tran
* **Legal / Native Vietnamese Name:** Bảo Trần (derived from personal email `tranbao64416@gmail.com` and verified LinkedIn slug `linkedin.com/in/bảo-trần-2171a5260`).
* **Canonical Professional Titles:**
  * Software Engineer
  * Fullstack Web Developer
  * Next.js Developer
  * Business Web Systems Builder
  * Independent Engineer

### 3.2 Professional Taglines & Positioning Statements
* **Header Tagline:**
  * *English:* `"Fullstack Systems + Mobile Delivery"` (`data/portfolio.ts:L233`)
  * *Vietnamese:* `"Hệ thống Fullstack + Phát triển ứng dụng Di động"` (`data/portfolio.ts:L898`)
* **Hero Eyebrow:**
  * *English:* `"Independent Engineer / Billy Tran"` (`data/portfolio.ts:L246`)
  * *Vietnamese:* `"Lập trình viên Độc lập / Billy Tran"` (`data/portfolio.ts:L911`)
* **Hero Headline Lead & Accent:**
  * *English:* `"Full-stack developer building business-ready web systems, dashboards, and client portals."` (`data/portfolio.ts:L247-L248`)
  * *Vietnamese:* `"Lập trình viên full-stack xây dựng hệ thống web, dashboard vận hành và cổng khách hàng doanh nghiệp."` (`data/portfolio.ts:L912-L913`)
* **Signature Focus / Orbit Philosophy:**
  * *English:* Eyebrow: `"Signature Focus"`, Title: `"Calm systems. Sharp execution. Product continuity."`, Description: `"Billy works at the point where interface precision, backend rigor, and mobile delivery need to feel like one coherent product system."` (`data/portfolio.ts:L258-L260`)
  * *Vietnamese:* Eyebrow: `"Trọng tâm Kỹ nghệ"`, Title: `"Hệ thống tối giản. Thực thi sắc sảo. Sản phẩm đồng nhất."`, Description: `"Tôi làm việc tại điểm giao thoa nơi sự sắc sảo của giao diện, sự chặt chẽ của hệ thống và tính đồng nhất trên di động hòa làm một sản phẩm hoàn chỉnh."` (`data/portfolio.ts:L923-L925`)
* **Footer Role Line & Brand Note:**
  * *English:* `"Software Engineer • Fullstack Web Developer • Next.js Developer"` | `"Building practical full-stack web systems for businesses, teams, and digital products."` (`data/portfolio.ts:L885-L886`)
  * *Vietnamese:* `"Kỹ sư Phần mềm • Lập trình viên Fullstack • Lập trình viên Next.js"` | `"Xây dựng hệ thống web full-stack thực tế cho doanh nghiệp, đội ngũ và các sản phẩm kỹ thuật số."` (`data/portfolio.ts:L1550-L1551`)

### 3.3 Complete Biography & Personal Narrative
* **Hero Introduction:**
  * *English:* `"I build practical web products with clean interfaces, secure data flows, and maintainable backend logic — from logistics operations dashboards to restaurant booking platforms and bilingual customer portals."` (`data/portfolio.ts:L249`)
  * *Vietnamese:* `"Tôi thiết kế các sản phẩm web thực tế với giao diện gọn gàng, luồng dữ liệu an toàn và logic backend dễ bảo trì — từ dashboard quản lý logistics đến hệ thống đặt bàn nhà hàng và cổng thông tin khách hàng song ngữ."` (`data/portfolio.ts:L914`)
* **About Section Narrative:**
  * *English Title:* `"I am a full-stack web developer focused on building practical systems for real business workflows."` (`data/portfolio.ts:L284`)
  * *English Description:* `"My recent work spans logistics operations dashboards, restaurant brand platforms, reservation systems, bilingual customer portals, and admin tools. I enjoy turning messy manual processes into clean interfaces, structured data models, and reliable workflows that teams can actually use."` (`data/portfolio.ts:L285`)
  * *English Paragraph 1:* `"I write clean TypeScript and C# backend logic, model relational databases with PostgreSQL, and connect services like Cloudinary, Resend, and external REST APIs to build complete web products."` (`data/portfolio.ts:L287`)
  * *English Paragraph 2:* `"Whether designing role-based admin panels or optimizing user-facing booking forms, I focus on what makes the system secure, performant, and maintainable over the long term."` (`data/portfolio.ts:L288`)
  * *Vietnamese Title:* `"Tôi là lập trình viên full-stack tập trung xây dựng các hệ thống thực tế cho quy trình vận hành doanh nghiệp."` (`data/portfolio.ts:L949`)
  * *Vietnamese Description:* `"Các dự án gần đây của tôi bao gồm dashboard quản lý logistics, nền tảng thương hiệu nhà hàng, hệ thống đặt bàn ăn, cổng thông tin khách hàng song ngữ và các công cụ quản trị nội bộ. Tôi yêu thích việc số hóa các quy trình thủ công phức tạp thành giao diện trực quan, mô hình dữ liệu chặt chẽ và luồng vận hành tin cậy."` (`data/portfolio.ts:L950`)
  * *Vietnamese Paragraph 1:* `"Tôi viết logic backend an toàn bằng TypeScript và C#, thiết kế cơ sở dữ liệu quan hệ với PostgreSQL, và tích hợp các dịch vụ như Cloudinary, Resend và các REST API bên ngoài để hoàn thiện sản phẩm web."` (`data/portfolio.ts:L952`)
  * *Vietnamese Paragraph 2:* `"Dù là thiết kế bảng quản trị phân quyền hay tối ưu hóa biểu mẫu đặt bàn cho người dùng, tôi luôn chú trọng tính bảo mật, hiệu năng và khả năng bảo trì lâu dài của hệ thống."` (`data/portfolio.ts:L953`)

### 3.4 Core Philosophy & Execution Pillars
The repository outlines 4 distinct philosophical pillars of engineering execution (`data/portfolio.ts:L290-L307` & `L955-L972`):
1. **Fullstack Development:**
   * *EN:* `"Implementing complete web flows across responsive frontends, backend APIs, and structured database models."`
   * *VI:* `"Triển khai toàn bộ quy trình web từ giao diện responsive, API backend đến mô hình cơ sở dữ liệu quan hệ."`
2. **Business Workflows:**
   * *EN:* `"Designing systems modeled around real-world business requirements, roles, and permissions."`
   * *VI:* `"Thiết kế hệ thống xoay quanh yêu cầu thực tế, phân vai trò và kiểm soát quyền truy cập chặt chẽ."`
3. **System Integration:**
   * *EN:* `"Connecting messaging layers, cloud media storage, and third-party APIs into clean service architectures."`
   * *VI:* `"Kết nối luồng gửi tin nhắn, lưu trữ phương tiện đám mây và các API bên thứ ba vào kiến trúc dịch vụ sạch."`
4. **Performance & SEO:**
   * *EN:* `"Tuning databases, optimizing static/dynamic asset loading, and setting proper meta configurations."`
   * *VI:* `"Tối ưu hóa cơ sở dữ liệu, đẩy nhanh tốc độ tải tài nguyên tĩnh/động và cấu hình meta chuẩn SEO."`

### 3.5 Availability, Engagement Modes & Geographic Context
* **Current Availability Statements:**
  * Header Pill (EN): `"Open to select product collaborations"` (`data/portfolio.ts:L235`)
  * Header Pill (VI): `"Sẵn sàng cho các cơ hội hợp tác sản phẩm"` (`data/portfolio.ts:L900`)
  * Hero Pill (EN): `"Open to remote web development roles, freelance projects, and business platform builds."` (`data/portfolio.ts:L250`)
  * Hero Pill (VI): `"Sẵn sàng nhận các vị trí full-stack remote, dự án freelance và phát triển hệ thống doanh nghiệp."` (`data/portfolio.ts:L915`)
* **Collaboration Note (Contact Area):**
  * *EN:* `"I am open to remote full-stack roles, freelance builds, and project-based collaboration. Send me a short brief, existing repo, or product idea — I can help turn it into a clean, maintainable web system."` (`data/portfolio.ts:L810, L831`)
  * *VI:* `"Tôi luôn sẵn sàng cho các vị trí full-stack remote, dự án freelance và hợp tác phát triển sản phẩm. Hãy gửi cho tôi bản mô tả ngắn, mã nguồn hiện tại hoặc ý tưởng sản phẩm — tôi sẽ giúp bạn biến nó thành một hệ thống web sạch sẽ và dễ bảo trì."` (`data/portfolio.ts:L1475, L1496`)
* **Location Context:** Explicitly remote-friendly, operates across global English and Vietnamese markets.
* **Education & Certifications:** None explicitly declared in repository code or content.

### 3.6 Public Professional Contact Information
* **Primary Professional Email:** `tranbao64416@gmail.com` (`data/portfolio.ts:L816, L832`)
* **GitHub Profile:** `https://github.com/BillNotAGamer` (Displayed as `github.com/BillNotAGamer`, `data/portfolio.ts:L821-L822`)
* **LinkedIn Profile:** `https://www.linkedin.com/in/bảo-trần-2171a5260` (Displayed as `linkedin.com/in/bảo-trần-2171a5260`, `data/portfolio.ts:L826-L827`)

---

## 04. COMPLETE SKILLS & TECHNOLOGY INVENTORY

The following inventory catalogs all technologies, frameworks, libraries, protocols, and methodologies evidenced in the codebase. Every item is classified according to its status:
* **EXPLICIT:** Directly showcased in public UI tech groups or project badges.
* **UNRENDERED:** Defined in data models or configuration but not currently displayed.
* **MENTIONED:** Referenced in case study text, narrative copy, or documentation.
* **INFRASTRUCTURE:** Present in repository dependencies, build pipelines, or configuration.

### 4.1 Categorized Skill Matrix

| Category | Technology / Capability | Classification | Evidence Source Location |
| :--- | :--- | :--- | :--- |
| **Frontend** | Next.js (App Router) | **EXPLICIT** | `data/portfolio.ts:L320`, `components/sections/tech-stack-section.tsx:L37` |
| **Frontend** | React (React 19) | **EXPLICIT** | `data/portfolio.ts:L321`, `package.json:L19` |
| **Frontend** | TypeScript | **EXPLICIT** | `data/portfolio.ts:L322`, `tsconfig.json:L7` |
| **Frontend** | Tailwind CSS (v4) | **EXPLICIT** | `data/portfolio.ts:L323`, `app/globals.css:L1` |
| **Frontend** | Razor Views | **EXPLICIT** | `data/portfolio.ts:L324`, `docs/PORTFOLIO_R1_REAL_PROJECTS_AUDIT_REPORT.md:L128` |
| **Frontend** | Vanilla JavaScript | **EXPLICIT** | `data/portfolio.ts:L325`, `data/portfolio.ts:L631` |
| **Frontend** | Responsive UI | **EXPLICIT** | `data/portfolio.ts:L326`, `components/ui/container.tsx` |
| **Frontend** | HTML5 & CSS3 | **EXPLICIT** | `data/portfolio.ts:L629-L630` (Project 3 stack) |
| **Frontend** | CSS-first `@theme` | **INFRASTRUCTURE**| `app/globals.css:L31-L42` |
| **Frontend** | Zod | **EXPLICIT** | `data/portfolio.ts:L412` (Project 1 stack) |
| **Backend** | Node.js | **EXPLICIT** | `data/portfolio.ts:L332` |
| **Backend** | ASP.NET Core (MVC) | **EXPLICIT** | `data/portfolio.ts:L333`, `data/portfolio.ts:L515` |
| **Backend** | C# | **EXPLICIT** | `data/portfolio.ts:L334`, `data/portfolio.ts:L516` |
| **Backend** | REST APIs | **EXPLICIT** | `data/portfolio.ts:L335`, `data/portfolio.ts:L632` |
| **Backend** | Auth Flows | **EXPLICIT** | `data/portfolio.ts:L336` |
| **Backend** | Business Logic | **EXPLICIT** | `data/portfolio.ts:L337` |
| **Backend** | Server Actions | **EXPLICIT** | `data/portfolio.ts:L338` |
| **Backend** | Nodemailer | **INFRASTRUCTURE**| `package.json:L18`, `app/api/contact/route.ts:L1` |
| **Backend** | SMTP Protocol | **INFRASTRUCTURE**| `app/api/contact/route.ts:L24-L32`, `scripts/check-contact-env.mjs` |
| **Database & ORM** | PostgreSQL | **EXPLICIT** | `data/portfolio.ts:L344`, `data/portfolio.ts:L408, L517` |
| **Database & ORM** | Drizzle ORM | **EXPLICIT** | `data/portfolio.ts:L345`, `data/portfolio.ts:L409` |
| **Database & ORM** | Entity Framework Core | **EXPLICIT** | `data/portfolio.ts:L346`, `data/portfolio.ts:L518` |
| **Database & ORM** | SQL Modeling | **EXPLICIT** | `data/portfolio.ts:L347` |
| **Database & ORM** | Relational Schemas | **EXPLICIT** | `data/portfolio.ts:L348` |
| **Database & ORM** | Neon Serverless Postgres| **MENTIONED** | `docs/PORTFOLIO_R1_REAL_PROJECTS_AUDIT_REPORT.md:L25` |
| **Auth & Security** | Better Auth | **EXPLICIT** | `data/portfolio.ts:L354`, `data/portfolio.ts:L410` |
| **Auth & Security** | JWT (JSON Web Tokens)| **EXPLICIT** | `data/portfolio.ts:L355`, `data/portfolio.ts:L633` |
| **Auth & Security** | RBAC (Role-Based Access)| **EXPLICIT** | `data/portfolio.ts:L356`, `data/portfolio.ts:L396` |
| **Auth & Security** | Session Management | **EXPLICIT** | `data/portfolio.ts:L357` |
| **Auth & Security** | Role-Based Workflows| **EXPLICIT** | `data/portfolio.ts:L358` |
| **Integrations** | Cloudinary API | **EXPLICIT** | `data/portfolio.ts:L364`, `data/portfolio.ts:L520` |
| **Integrations** | Resend API | **EXPLICIT** | `data/portfolio.ts:L365`, `data/portfolio.ts:L521` |
| **Integrations** | Google Drive API | **EXPLICIT** | `data/portfolio.ts:L366`, `docs/PORTFOLIO_R1_REAL_PROJECTS_AUDIT_REPORT.md:L29` |
| **Integrations** | Vercel Platform | **EXPLICIT** | `data/portfolio.ts:L367`, `data/portfolio.ts:L634` |
| **Integrations** | Railway Cloud | **EXPLICIT** | `data/portfolio.ts:L368`, `docs/PORTFOLIO_R1_REAL_PROJECTS_AUDIT_REPORT.md:L104` |
| **Integrations** | REST Integrations | **EXPLICIT** | `data/portfolio.ts:L369` |
| **Product Delivery** | Admin Dashboards | **EXPLICIT** | `data/portfolio.ts:L375`, `data/portfolio.ts:L277` |
| **Product Delivery** | Booking Systems | **EXPLICIT** | `data/portfolio.ts:L376`, `data/portfolio.ts:L278` |
| **Product Delivery** | Logistics Workflows | **EXPLICIT** | `data/portfolio.ts:L377` |
| **Product Delivery** | Client Portals | **EXPLICIT** | `data/portfolio.ts:L378`, `data/portfolio.ts:L279` |
| **Product Delivery** | Bilingual UX (i18n) | **EXPLICIT** | `data/portfolio.ts:L379`, `data/portfolio.ts:L280` |
| **Product Delivery** | SEO-aware Pages | **EXPLICIT** | `data/portfolio.ts:L380`, `app/sitemap.ts`, `app/robots.ts` |
| **3D & Graphics** | Three.js | **INFRASTRUCTURE**| `package.json:L21`, `components/three/hero-mark-scene.tsx` |
| **3D & Graphics** | React Three Fiber (R3F)| **INFRASTRUCTURE**| `package.json:L14` |
| **3D & Graphics** | React Three Drei | **INFRASTRUCTURE**| `package.json:L13` |
| **3D & Graphics** | WebGL / GLSL Shaders| **INFRASTRUCTURE**| `components/three/hero-mark.tsx:L8, L112` |
| **Motion & UX** | GSAP 3 (ScrollTrigger/SplitText)| **INFRASTRUCTURE**| `package.json:L15`, `lib/motion/choreography.ts` |
| **Motion & UX** | Lenis Smooth Scroll | **INFRASTRUCTURE**| `package.json:L16`, `components/ui/motion-runtime.tsx` |
| **Mobile (Historical)**| React Native / Expo | **ARCHIVED/MENTIONED**| `docs/PORTFOLIO_R0_DEEP_AUDIT_REPORT.md:L214`, `docs/PORTFOLIO_R1:L244` |
| **DevOps & Tooling** | Docker | **MENTIONED** | `docs/PORTFOLIO_R1_REAL_PROJECTS_AUDIT_REPORT.md:L246` |
| **DevOps & Tooling** | Turbopack | **INFRASTRUCTURE**| `docs/audit/2026-10-29-portfolio-audit.md:L34` |

---

## 05. COMPLETE PROJECT CATALOG

### 5.1 Project Summary Table

| # | Project Name | Slug | Category | Production Status | Source Traceability | Key Technical Stack |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | **UniWave Go Freight** | `uniwave-go-freight` | Fullstack Logistics Operations | Production Client Work | `data/portfolio.ts:L391-L499`, `docs/PORTFOLIO_R1:L7-L83` | Next.js, React, TypeScript, PostgreSQL, Drizzle ORM, Better Auth, Tailwind CSS, Zod |
| **02** | **Truyền Thuyết Champong Brand Portal** | `truyen-thuyet-champong` | Restaurant Web Platform | Production Client Work | `data/portfolio.ts:L501-L612`, `docs/PORTFOLIO_R1:L85-L154` | ASP.NET Core, C#, PostgreSQL, Entity Framework Core, Tailwind CSS, Cloudinary, Resend, Razor Views |
| **03** | **UniWave Customer Portal** | `uniwave-customer-portal` | Bilingual Client Portal | Production Client Work | `data/portfolio.ts:L614-L726`, `docs/PORTFOLIO_R1:L156-L225` | HTML5, CSS3, JavaScript, REST API, JWT, Vercel, i18n, JSON |
| *H1* | *Frame Commerce* | *(archived)* | Web + Systems | Replaced Prototype | `docs/PORTFOLIO_R0_DEEP_AUDIT_REPORT.md:L198-L203` | Next.js, TypeScript, Node.js, PostgreSQL, Redis, Stripe |
| *H2* | *Pulseboard* | *(archived)* | Product Dashboard | Replaced Prototype | `docs/PORTFOLIO_R0_DEEP_AUDIT_REPORT.md:L204-L209` | React, Next.js, Tailwind CSS, Data Viz, API Design, Auth |
| *H3* | *Northstar Mobile* | *(archived)* | Mobile Product | Replaced Prototype | `docs/PORTFOLIO_R0_DEEP_AUDIT_REPORT.md:L210-L215` | React Native, Expo, TypeScript, Realtime Sync, Offline Support |

---

## 06. FULL PROJECT CONTENT EXTRACTION

### 6.1 Project 01: UniWave Go Freight

#### Identity, Classification & Source References
* **Exact Project Name:** UniWave Go Freight
* **Slug:** `uniwave-go-freight`
* **Category (EN):** `"Fullstack Logistics Operations"` (`data/portfolio.ts:L393`)
* **Category (VI):** `"Hệ thống vận hành logistics full-stack"` (`data/portfolio.ts:L1058`)
* **Impact Label (EN):** `"Core Operations"` (`data/portfolio.ts:L402`)
* **Impact Label (VI):** `"Vận hành Cốt lõi"` (`data/portfolio.ts:L1067`)
* **Primary Source Files:**
  * `data/portfolio.ts:L391-L499` (English Content)
  * `data/portfolio.ts:L1056-L1163` (Vietnamese Content)
  * `app/[locale]/projects/[slug]/page.tsx:L1-L476` (Case Study Template)
  * `docs/PORTFOLIO_R1_REAL_PROJECTS_AUDIT_REPORT.md:L7-L83` (Underlying Codebase Evidence)

#### Short Descriptions & Impact
* **Short Description (EN):** `"A full-stack logistics operations dashboard for managing freight jobsheets, role-based sales/accounting workflows, and structured tax calculation rules."` (`data/portfolio.ts:L394`)
* **Short Description (VI):** `"Dashboard quản lý logistics full-stack hỗ trợ xử lý jobsheet vận chuyển, quy trình phân quyền giữa bộ phận bán hàng/kế toán, và quy tắc tính thuế tự động."` (`data/portfolio.ts:L1059`)
* **Impact Narrative (EN):** `"Built as a production-oriented internal operations platform, it brings logistics workflows into a secure Next.js dashboard separating sales and accounting data."` (`data/portfolio.ts:L403`)
* **Impact Narrative (VI):** `"Được xây dựng như một nền tảng nội bộ thực tế, dự án đưa toàn bộ quy trình logistics vào một dashboard Next.js an toàn, phân tách rõ ràng dữ liệu kinh doanh và kế toán."` (`data/portfolio.ts:L1068`)

#### Core Features (Homepage Summary)
* **Feature 1:**
  * *EN:* `"Role-based dashboards for Sales, Accounting, and Admin"` (`data/portfolio.ts:L396`)
  * *VI:* `"Dashboard theo vai trò cho Sales, Accounting và Admin"` (`data/portfolio.ts:L1061`)
* **Feature 2:**
  * *EN:* `"Structured shipping note and jobsheet workflows"` (`data/portfolio.ts:L397`)
  * *VI:* `"Quy trình shipping note và jobsheet có cấu trúc rõ ràng"` (`data/portfolio.ts:L1062`)
* **Feature 3:**
  * *EN:* `"Separated selling charges, buying charges, and tax-sensitive records"` (`data/portfolio.ts:L398`)
  * *VI:* `"Tách selling charges, buying charges và dữ liệu nhạy cảm về thuế"` (`data/portfolio.ts:L1063`)
* **Feature 4:**
  * *EN:* `"PostgreSQL-backed operational data with type-safe schema handling"` (`data/portfolio.ts:L399`)
  * *VI:* `"Dữ liệu vận hành lưu trên PostgreSQL với schema type-safe"` (`data/portfolio.ts:L1064`)

#### Case Study Detail: Overview Narrative
* **English Overview Paragraphs:**
  1. `"UniWave Go Freight is positioned as an internal logistics operations system for handling freight jobsheets, charge structures, and role-based operational workflows in one place."` (`data/portfolio.ts:L425`)
  2. `"The project emphasizes secure full-stack delivery with Next.js App Router, TypeScript, PostgreSQL, Drizzle ORM, and Better Auth, making it the strongest technical case study in the portfolio."` (`data/portfolio.ts:L426`)
  3. `"Rather than treating the workflow as a set of disconnected forms, the system organizes operational records, permissions, and financial visibility around real day-to-day roles."` (`data/portfolio.ts:L427`)
* **Vietnamese Overview Paragraphs:**
  1. `"UniWave Go Freight được định vị là một hệ thống vận hành logistics nội bộ, nơi jobsheet, charge structure và workflow theo vai trò được gom về một nơi thay vì xử lý rời rạc."` (`data/portfolio.ts:L1090`)
  2. `"Đây là case study full-stack mạnh nhất trong portfolio, tập trung vào Next.js App Router, TypeScript, PostgreSQL, Drizzle ORM và Better Auth."` (`data/portfolio.ts:L1091`)
  3. `"Điểm quan trọng của dự án là đưa dữ liệu vận hành, quyền truy cập và logic tài chính về một cấu trúc rõ ràng theo đúng vai trò sử dụng hằng ngày."` (`data/portfolio.ts:L1092`)

#### Case Study Detail: Problem Statement
* **English Problem Items:**
  1. `"Freight operations often depend on scattered spreadsheets, copied files, and manual handoffs between teams."` (`data/portfolio.ts:L431`)
  2. `"Sales and accounting teams need different visibility into pricing, costs, and margin-sensitive data."` (`data/portfolio.ts:L432`)
  3. `"Jobsheets, shipping notes, selling charges, buying charges, VAT logic, and export-ready records need structured handling instead of informal tracking."` (`data/portfolio.ts:L433`)
* **Vietnamese Problem Items:**
  1. `"Nhiều quy trình freight vẫn dựa vào spreadsheet rời rạc, file copy thủ công và các bước handoff thiếu kiểm soát."` (`data/portfolio.ts:L1096`)
  2. `"Bộ phận sales và accounting cần mức độ hiển thị dữ liệu khác nhau, đặc biệt với các thông tin nhạy cảm về giá vốn và margin."` (`data/portfolio.ts:L1097`)
  3. `"Jobsheet, shipping note, selling charge, buying charge, VAT và dữ liệu phục vụ export cần được xử lý có cấu trúc thay vì theo dõi thủ công."` (`data/portfolio.ts:L1098`)

#### Case Study Detail: Proposed Solution
* **English Solution Items:**
  1. `"The system was built as a secure internal dashboard with role-based access for Sales, Accounting, and Admin flows."` (`data/portfolio.ts:L437`)
  2. `"Operational data was modeled in PostgreSQL with Drizzle ORM so freight records, charges, and related workflows could stay consistent and type-safe across the application."` (`data/portfolio.ts:L438`)
  3. `"Better Auth and session-aware routing were used to support role-aware permissions, while shipping note, charge, and VAT logic were mapped into maintainable web workflows."` (`data/portfolio.ts:L439`)
* **Vietnamese Solution Items:**
  1. `"Hệ thống được xây như một dashboard nội bộ bảo mật, với phân quyền cho Sales, Accounting và Admin."` (`data/portfolio.ts:L1102`)
  2. `"Dữ liệu vận hành được mô hình hóa trên PostgreSQL bằng Drizzle ORM để freight records, charges và các workflow liên quan giữ được tính nhất quán và type-safe."` (`data/portfolio.ts:L1103`)
  3. `"Better Auth cùng session-aware routing được dùng để hỗ trợ phân quyền theo vai trò, đồng thời workflow cho shipping note, charge và VAT được chuyển thành các luồng web dễ bảo trì."` (`data/portfolio.ts:L1104`)

#### Case Study Detail: Role and Responsibilities
* **English Role Items:**
  1. `"Designed and implemented the full-stack application structure across the frontend, backend, and data layer."` (`data/portfolio.ts:L443`)
  2. `"Built the relational database schema and type-safe data flows used by the operational workflows."` (`data/portfolio.ts:L444`)
  3. `"Implemented role-aware views and permission-sensitive workflow behavior."` (`data/portfolio.ts:L445`)
  4. `"Helped translate manual freight operations into a maintainable internal web system."` (`data/portfolio.ts:L446`)
* **Vietnamese Role Items:**
  1. `"Thiết kế và triển khai cấu trúc full-stack cho frontend, backend và data layer."` (`data/portfolio.ts:L1108`)
  2. `"Xây dựng relational schema và các luồng dữ liệu type-safe cho workflow vận hành."` (`data/portfolio.ts:L1109`)
  3. `"Triển khai giao diện và hành vi hệ thống theo từng vai trò sử dụng."` (`data/portfolio.ts:L1110`)
  4. `"Hỗ trợ chuyển các thao tác freight thủ công thành một hệ thống nội bộ dễ bảo trì hơn."` (`data/portfolio.ts:L1111`)

#### Case Study Detail: Technical Highlights (5 Subsections)
1. **Role-based access with Better Auth / Phân quyền với Better Auth:**
   * *EN:* `"Sales, Accounting, and Admin flows were separated so each role could work with the right level of visibility and control."` (`data/portfolio.ts:L452`)
   * *VI:* `"Luồng Sales, Accounting và Admin được tách rõ để mỗi vai trò làm việc với đúng mức dữ liệu và quyền hạn cần thiết."` (`data/portfolio.ts:L1117`)
2. **Relational schema with PostgreSQL and Drizzle ORM / Relational schema với PostgreSQL và Drizzle ORM:**
   * *EN:* `"Core freight records, charges, and related entities were modeled in a structured schema to reduce ambiguity and keep updates predictable."` (`data/portfolio.ts:L456`)
   * *VI:* `"Freight records, charges và các entity liên quan được mô hình hóa chặt chẽ để giảm mơ hồ và giúp cập nhật dữ liệu ổn định hơn."` (`data/portfolio.ts:L1121`)
3. **Shipping note and charge workflow handling / Workflow shipping note và charge:**
   * *EN:* `"Shipping notes, selling charges, and buying charges were organized into operational CRUD flows rather than loose spreadsheet-style data entry."` (`data/portfolio.ts:L460`)
   * *VI:* `"Shipping note, selling charge và buying charge được đưa vào các luồng CRUD vận hành rõ ràng thay vì nhập liệu kiểu spreadsheet."` (`data/portfolio.ts:L1125`)
4. **VAT and tax-rule logic / Logic VAT và tax-rule:**
   * *EN:* `"Tax-sensitive operational records were handled with explicit workflow rules so accounting-related calculations were clearer and easier to maintain."` (`data/portfolio.ts:L464`)
   * *VI:* `"Các bản ghi nhạy cảm về thuế được xử lý bằng rule rõ ràng để việc theo dõi phía accounting dễ hiểu và dễ bảo trì hơn."` (`data/portfolio.ts:L1129`)
5. **Export-ready operational records / Bản ghi sẵn sàng cho export:**
   * *EN:* `"The system was shaped around records that could support reporting and downstream export needs without rebuilding the data model later."` (`data/portfolio.ts:L468`)
   * *VI:* `"Cấu trúc dữ liệu được thiết kế theo hướng phục vụ reporting và export về sau mà không phải đập lại mô hình từ đầu."` (`data/portfolio.ts:L1133`)

#### Case Study Detail: Business Value & Outcomes
* **English Business Value Items:**
  1. `"Creates more structured freight operations with less reliance on spreadsheet-only coordination."` (`data/portfolio.ts:L474`)
  2. `"Improves privacy for margin-sensitive accounting data by separating visibility across roles."` (`data/portfolio.ts:L475`)
  3. `"Clarifies operational ownership between sales, accounting, and admin users."` (`data/portfolio.ts:L476`)
  4. `"Provides a more maintainable foundation for future logistics workflow expansion."` (`data/portfolio.ts:L477`)
* **Vietnamese Business Value Items:**
  1. `"Giúp quy trình freight có cấu trúc hơn và bớt phụ thuộc vào spreadsheet."` (`data/portfolio.ts:L1139`)
  2. `"Tăng mức riêng tư cho dữ liệu nhạy cảm về kế toán và margin."` (`data/portfolio.ts:L1140`)
  3. `"Làm rõ trách nhiệm vận hành giữa sales, accounting và admin."` (`data/portfolio.ts:L1141`)
  4. `"Tạo nền tảng dễ mở rộng hơn cho các workflow logistics về sau."` (`data/portfolio.ts:L1142`)

#### Case Study Detail: Navigation, CTAs & Links
* **Back Label:** EN: `"Back to projects"` | VI: `"Quay lại danh sách dự án"`
* **Contact CTA Title:** EN: `"Discuss a similar project"` | VI: `"Trao đổi về dự án tương tự"`
* **Contact CTA Description:** 
  * *EN:* `"If you need a structured internal system for operations, roles, and workflow visibility, this is the type of product work I can help shape and implement."`
  * *VI:* `"Nếu bạn cần một hệ thống nội bộ có workflow rõ ràng, phân vai và kiểm soát dữ liệu tốt hơn, đây là kiểu sản phẩm tôi có thể cùng xây dựng."`
* **Contact CTA Label:** EN: `"Go to contact form"` | VI: `"Đi tới form liên hệ"`
* **Preview Destination:** `#contact` (Label EN: `"Discuss Demo"`, Label VI: `"Trao đổi demo"`)
* **Source Destination:** `#contact` (Label EN: `"Source on request"`, Label VI: `"Mã nguồn theo yêu cầu"`)
* **Case Study Metadata:**
  * Title (EN): `"UniWave Go Freight Case Study"`
  * Title (VI): `"Case study UniWave Go Freight"`
  * Description (EN): `"Bilingual case study for UniWave Go Freight, a full-stack logistics operations system built with Next.js, TypeScript, PostgreSQL, Drizzle ORM, and Better Auth."`
  * Description (VI): `"Case study song ngữ cho UniWave Go Freight, hệ thống vận hành logistics full-stack xây bằng Next.js, TypeScript, PostgreSQL, Drizzle ORM và Better Auth."`
  * Keywords: `["UniWave Go Freight", "logistics operations system", "Next.js case study", "PostgreSQL dashboard", "Drizzle ORM", "Better Auth"]`

---

### 6.2 Project 02: Truyền Thuyết Champong Brand Portal

#### Identity, Classification & Source References
* **Exact Project Name:** Truyền Thuyết Champong Brand Portal
* **Slug:** `truyen-thuyet-champong`
* **Category (EN):** `"Restaurant Web Platform"` (`data/portfolio.ts:L502`)
* **Category (VI):** `"Nền tảng web cho nhà hàng"` (`data/portfolio.ts:L1167`)
* **Impact Label (EN):** `"Business Digital Channel"` (`data/portfolio.ts:L512`)
* **Impact Label (VI):** `"Kênh Số Doanh nghiệp"` (`data/portfolio.ts:L1177`)
* **Primary Source Files:**
  * `data/portfolio.ts:L501-L612` (English Content)
  * `data/portfolio.ts:L1165-L1276` (Vietnamese Content)
  * `app/[locale]/projects/[slug]/page.tsx:L1-L476` (Case Study Template)
  * `docs/PORTFOLIO_R1_REAL_PROJECTS_AUDIT_REPORT.md:L85-L154` (Underlying Codebase Evidence)

#### Short Descriptions & Impact
* **Short Description (EN):** `"A restaurant brand platform combining a public marketing website, digital menu experience, reservation flow, and back-office management tools."` (`data/portfolio.ts:L503`)
* **Short Description (VI):** `"Nền tảng thương hiệu nhà hàng kết hợp trang giới thiệu công cộng, trải nghiệm thực đơn số tương tác, luồng đặt bàn tự động và các công cụ quản trị nội bộ."` (`data/portfolio.ts:L1168`)
* **Impact Narrative (EN):** `"Delivers a full web presence for a restaurant brand, combining table booking logic, email notifications, Cloudinary-powered media handling, and branch locators."` (`data/portfolio.ts:L513`)
* **Impact Narrative (VI):** `"Cung cấp sự hiện diện số toàn diện cho chuỗi nhà hàng ẩm thực Hàn Quốc, tích hợp logic đặt bàn, thông báo email, xử lý hình ảnh Cloudinary và tìm kiếm chi nhánh."` (`data/portfolio.ts:L1178`)

#### Core Features (Homepage Summary)
* **Feature 1:**
  * *EN:* `"Public restaurant brand pages with branch and menu discovery"` (`data/portfolio.ts:L506`)
  * *VI:* `"Trang thương hiệu công khai với thông tin chi nhánh và menu"` (`data/portfolio.ts:L1171`)
* **Feature 2:**
  * *EN:* `"Reservation logic with availability and blockout handling"` (`data/portfolio.ts:L507`)
  * *VI:* `"Logic đặt bàn có availability và blockout rõ ràng"` (`data/portfolio.ts:L1172`)
* **Feature 3:**
  * *EN:* `"Admin workflows for content, branches, menus, and bookings"` (`data/portfolio.ts:L508`)
  * *VI:* `"Workflow admin cho nội dung, chi nhánh, menu và booking"` (`data/portfolio.ts:L1173`)
* **Feature 4:**
  * *EN:* `"Cloudinary-backed media handling and booking email notifications"` (`data/portfolio.ts:L509`)
  * *VI:* `"Xử lý media qua Cloudinary và email booking tự động"` (`data/portfolio.ts:L1174`)

#### Case Study Detail: Overview Narrative
* **English Overview Paragraphs:**
  1. `"Truyền Thuyết Champong Brand Portal is positioned as a restaurant business platform rather than a simple brochure website."` (`data/portfolio.ts:L534`)
  2. `"The project connects public brand presentation, menu exploration, and reservation flows with internal admin workflows used by restaurant staff."` (`data/portfolio.ts:L535`)
  3. `"It demonstrates practical backend and business workflow work with ASP.NET Core MVC, PostgreSQL, Entity Framework Core, Cloudinary, and Resend."` (`data/portfolio.ts:L536`)
* **Vietnamese Overview Paragraphs:**
  1. `"Truyền Thuyết Champong Brand Portal được định vị như một nền tảng kinh doanh cho nhà hàng, chứ không chỉ là website giới thiệu đơn thuần."` (`data/portfolio.ts:L1199`)
  2. `"Dự án kết nối phần trình bày thương hiệu công khai, trải nghiệm xem menu, luồng đặt bàn và các workflow quản trị nội bộ cho staff."` (`data/portfolio.ts:L1200`)
  3. `"Đây là ví dụ rõ về backend và business workflow với ASP.NET Core MVC, PostgreSQL, Entity Framework Core, Cloudinary và Resend."` (`data/portfolio.ts:L1201`)

#### Case Study Detail: Problem Statement
* **English Problem Items:**
  1. `"A restaurant brand needs more than static pages to support real customer and staff workflows."` (`data/portfolio.ts:L541`)
  2. `"Customers need access to menu, branch, and booking information in a usable digital format."` (`data/portfolio.ts:L542`)
  3. `"Staff need internal tools to manage reservations, content, branches, and menus without treating updates as code changes."` (`data/portfolio.ts:L543`)
* **Vietnamese Problem Items:**
  1. `"Một thương hiệu nhà hàng cần nhiều hơn các trang tĩnh nếu muốn hỗ trợ đồng thời khách hàng và vận hành nội bộ."` (`data/portfolio.ts:L1206`)
  2. `"Khách cần xem menu, chi nhánh và thông tin đặt bàn theo cách dễ sử dụng hơn."` (`data/portfolio.ts:L1207`)
  3. `"Staff cần công cụ để quản lý booking, nội dung, chi nhánh và menu mà không phải đụng vào code mỗi lần cập nhật."` (`data/portfolio.ts:L1208`)

#### Case Study Detail: Proposed Solution
* **English Solution Items:**
  1. `"The platform combines public-facing pages with admin workflows so the website can support both brand communication and day-to-day restaurant operations."` (`data/portfolio.ts:L547`)
  2. `"Reservation logic was built around branch availability and holiday or blockout rules, helping bookings reflect more realistic operating conditions."` (`data/portfolio.ts:L548`)
  3. `"Cloudinary was integrated for media handling, while Resend was used for booking-related email communication and an interactive menu flipbook supported richer menu browsing."` (`data/portfolio.ts:L549`)
* **Vietnamese Solution Items:**
  1. `"Nền tảng kết hợp phần public-facing với các workflow admin để website vừa làm tốt vai trò thương hiệu, vừa hỗ trợ vận hành hằng ngày."` (`data/portfolio.ts:L1212`)
  2. `"Logic reservation được xây theo availability của từng chi nhánh, đồng thời tính tới holiday và blockout rule."` (`data/portfolio.ts:L1213`)
  3. `"Cloudinary được dùng cho media handling, Resend hỗ trợ thông báo booking và trải nghiệm menu flipbook giúp phần menu sống động hơn."` (`data/portfolio.ts:L1214`)

#### Case Study Detail: Role and Responsibilities
* **English Role Items:**
  1. `"Built backend services and MVC workflows across the public site and admin areas."` (`data/portfolio.ts:L553`)
  2. `"Structured Entity Framework Core models and PostgreSQL-backed data flows."` (`data/portfolio.ts:L554`)
  3. `"Implemented admin workflows for bookings, branches, menus, and content management."` (`data/portfolio.ts:L555`)
  4. `"Helped connect customer-facing restaurant UX with internal operational needs."` (`data/portfolio.ts:L556`)
* **Vietnamese Role Items:**
  1. `"Xây dựng backend services và MVC workflows cho cả phần public site lẫn admin."` (`data/portfolio.ts:L1218`)
  2. `"Thiết kế Entity Framework Core models và data flow trên PostgreSQL."` (`data/portfolio.ts:L1219`)
  3. `"Triển khai workflow admin cho booking, chi nhánh, menu và quản lý nội dung."` (`data/portfolio.ts:L1220`)
  4. `"Hỗ trợ kết nối UX phía khách hàng với các nhu cầu vận hành thực tế của nhà hàng."` (`data/portfolio.ts:L1221`)

#### Case Study Detail: Technical Highlights (6 Subsections)
1. **ASP.NET Core MVC architecture / Kiến trúc ASP.NET Core MVC:**
   * *EN:* `"The application was organized around an MVC structure that supported both public pages and staff-facing management workflows."` (`data/portfolio.ts:L562`)
   * *VI:* `"Ứng dụng được tổ chức theo cấu trúc MVC để phục vụ đồng thời phần public pages và các workflow quản trị cho staff."` (`data/portfolio.ts:L1227`)
2. **Entity Framework Core data model / Data model với Entity Framework Core:**
   * *EN:* `"Reservation, branch, content, and menu data were modeled in a structured relational layer backed by PostgreSQL."` (`data/portfolio.ts:L567`)
   * *VI:* `"Reservation, branch, content và menu được mô hình hóa thành lớp dữ liệu quan hệ rõ ràng trên PostgreSQL."` (`data/portfolio.ts:L1232`)
3. **Reservation and branch availability logic / Logic đặt bàn và availability theo chi nhánh:**
   * *EN:* `"Booking flows accounted for branch-specific availability as well as holiday and blockout conditions."` (`data/portfolio.ts:L571`)
   * *VI:* `"Booking flow có tính tới availability của từng branch, cùng các điều kiện holiday và blockout."` (`data/portfolio.ts:L1236`)
4. **Resend notification flow / Thông báo email qua Resend:**
   * *EN:* `"Booking-related communication was supported through email notifications instead of leaving confirmation entirely to manual follow-up."` (`data/portfolio.ts:L574`)
   * *VI:* `"Các email liên quan tới booking được tự động hóa thay vì phụ thuộc hoàn toàn vào việc follow-up thủ công."` (`data/portfolio.ts:L1240`)
5. **Cloudinary media pipeline / Media pipeline với Cloudinary:**
   * *EN:* `"Media assets could be managed more cleanly without hardcoding images into static templates."` (`data/portfolio.ts:L578`)
   * *VI:* `"Việc quản lý hình ảnh và media sạch hơn thay vì hardcode asset vào template tĩnh."` (`data/portfolio.ts:L1244`)
6. **Interactive menu flipbook / Interactive menu flipbook:**
   * *EN:* `"The menu experience was designed to feel more presentation-ready than a plain static image list."` (`data/portfolio.ts:L582`)
   * *VI:* `"Phần menu được triển khai theo hướng trình bày hấp dẫn hơn so với việc chỉ liệt kê ảnh tĩnh."` (`data/portfolio.ts:L1248`)

#### Case Study Detail: Business Value & Outcomes
* **English Business Value Items:**
  1. `"Improves the customer booking experience with clearer digital reservation flows."` (`data/portfolio.ts:L588`)
  2. `"Makes restaurant content and media easier to manage without repeated code edits."` (`data/portfolio.ts:L589`)
  3. `"Strengthens brand presentation across public-facing pages."` (`data/portfolio.ts:L590`)
  4. `"Reduces operational friction for staff managing reservations, branches, and menu content."` (`data/portfolio.ts:L591`)
* **Vietnamese Business Value Items:**
  1. `"Cải thiện trải nghiệm đặt bàn cho khách hàng bằng luồng số rõ ràng hơn."` (`data/portfolio.ts:L1253`)
  2. `"Giúp nội dung và media của nhà hàng được cập nhật dễ hơn mà không cần sửa code liên tục."` (`data/portfolio.ts:L1254`)
  3. `"Tăng chất lượng trình bày thương hiệu trên môi trường số."` (`data/portfolio.ts:L1255`)
  4. `"Giảm ma sát vận hành cho staff khi quản lý booking, chi nhánh và menu."` (`data/portfolio.ts:L1256`)

#### Case Study Detail: Navigation, CTAs & Links
* **Back Label:** EN: `"Back to projects"` | VI: `"Quay lại danh sách dự án"`
* **Contact CTA Title:** EN: `"Discuss a similar project"` | VI: `"Trao đổi về dự án tương tự"`
* **Contact CTA Description:** 
  * *EN:* `"If you need a business website that also supports booking logic and internal workflows, this project reflects the kind of platform work I can help deliver."`
  * *VI:* `"Nếu bạn cần website doanh nghiệp có logic booking và workflow nội bộ đi cùng nhau, đây là kiểu nền tảng tôi có thể hỗ trợ xây dựng."`
* **Contact CTA Label:** EN: `"Go to contact form"` | VI: `"Đi tới form liên hệ"`
* **Preview Destination:** `#contact` (Label EN: `"Discuss Demo"`, Label VI: `"Trao đổi demo"`)
* **Source Destination:** `#contact` (Label EN: `"Source on request"`, Label VI: `"Mã nguồn theo yêu cầu"`)
* **Case Study Metadata:**
  * Title (EN): `"Truyền Thuyết Champong Brand Portal Case Study"`
  * Title (VI): `"Case study Truyền Thuyết Champong Brand Portal"`
  * Description (EN): `"Bilingual case study for Truyền Thuyết Champong Brand Portal, a restaurant platform combining public brand pages, reservation logic, admin workflows, Cloudinary, and Resend."`
  * Description (VI): `"Case study song ngữ cho Truyền Thuyết Champong Brand Portal, nền tảng nhà hàng kết hợp website thương hiệu, reservation flow, admin workflow, Cloudinary và Resend."`
  * Keywords: `["Truyền Thuyết Champong", "restaurant web platform", "ASP.NET Core MVC case study", "Entity Framework Core", "Cloudinary", "Resend"]`

---

### 6.3 Project 03: UniWave Customer Portal

#### Identity, Classification & Source References
* **Exact Project Name:** UniWave Customer Portal
* **Slug:** `uniwave-customer-portal`
* **Category (EN):** `"Bilingual Client Portal"` (`data/portfolio.ts:L616`)
* **Category (VI):** `"Cổng khách hàng song ngữ"` (`data/portfolio.ts:L1281`)
* **Impact Label (EN):** `"Self-Service Integration"` (`data/portfolio.ts:L626`)
* **Impact Label (VI):** `"Tích hợp Tự phục vụ"` (`data/portfolio.ts:L1291`)
* **Primary Source Files:**
  * `data/portfolio.ts:L614-L726` (English Content)
  * `data/portfolio.ts:L1279-L1391` (Vietnamese Content)
  * `app/[locale]/projects/[slug]/page.tsx:L1-L476` (Case Study Template)
  * `docs/PORTFOLIO_R1_REAL_PROJECTS_AUDIT_REPORT.md:L156-L225` (Underlying Codebase Evidence)

#### Short Descriptions & Impact
* **Short Description (EN):** `"A bilingual logistics customer portal with shipment tracking, freight quote estimation, and JWT-secured client dashboard flows."` (`data/portfolio.ts:L617`)
* **Short Description (VI):** `"Cổng thông tin khách hàng logistics song ngữ tích hợp tính năng tra cứu trạng thái lô hàng, ước tính báo giá và luồng dashboard khách hàng bảo mật bằng JWT."` (`data/portfolio.ts:L1282`)
* **Impact Narrative (EN):** `"UniWave Customer Portal focuses on lightweight, practical client-side delivery. It combines a custom translation engine, REST API calls, Vercel rewrites, and JWT handling."` (`data/portfolio.ts:L627`)
* **Impact Narrative (VI):** `"UniWave Customer Portal tập trung vào việc triển khai phía client gọn nhẹ và hiệu quả. Dự án kết hợp bộ dịch ngôn ngữ tùy biến, kết nối REST API, định tuyến Vercel và quản lý phiên JWT."` (`data/portfolio.ts:L1292`)

#### Core Features (Homepage Summary)
* **Feature 1:**
  * *EN:* `"Bilingual Vietnamese and English customer-facing flows"` (`data/portfolio.ts:L620`)
  * *VI:* `"Luồng sử dụng song ngữ Việt - Anh cho khách hàng"` (`data/portfolio.ts:L1285`)
* **Feature 2:**
  * *EN:* `"Shipment tracking and freight quote estimation UI"` (`data/portfolio.ts:L621`)
  * *VI:* `"UI tra cứu shipment và ước tính báo giá"` (`data/portfolio.ts:L1286`)
* **Feature 3:**
  * *EN:* `"JWT token storage, expiry checks, and authenticated requests"` (`data/portfolio.ts:L622`)
  * *VI:* `"Lưu JWT, kiểm tra hết hạn và request có xác thực"` (`data/portfolio.ts:L1287`)
* **Feature 4:**
  * *EN:* `"Lightweight portal architecture with Vercel rewrite routing"` (`data/portfolio.ts:L623`)
  * *VI:* `"Portal gọn nhẹ với định tuyến rewrite trên Vercel"` (`data/portfolio.ts:L1288`)

#### Case Study Detail: Overview Narrative
* **English Overview Paragraphs:**
  1. `"UniWave Customer Portal is positioned as a bilingual client-facing logistics portal focused on practical self-service rather than unnecessary framework complexity."` (`data/portfolio.ts:L649`)
  2. `"The project combines lightweight frontend delivery, REST API integration, and JWT-based session handling to support authenticated tracking and quote-related flows."` (`data/portfolio.ts:L650`)
  3. `"It is also a strong example of practical localization work, showing how bilingual routing and interface copy can stay clear without turning the product into a heavy SPA."` (`data/portfolio.ts:L651`)
* **Vietnamese Overview Paragraphs:**
  1. `"UniWave Customer Portal được định vị là một cổng khách hàng logistics song ngữ, tập trung vào self-service thực tế thay vì đẩy dự án theo hướng SPA nặng nề."` (`data/portfolio.ts:L1314`)
  2. `"Dự án kết hợp frontend gọn nhẹ, REST API integration và JWT-based session handling để phục vụ các luồng tracking và quote có xác thực."` (`data/portfolio.ts:L1315`)
  3. `"Đây cũng là ví dụ rõ cho việc làm i18n thực dụng, nơi bilingual routing và interface copy được giữ gọn, rõ và dễ vận hành."` (`data/portfolio.ts:L1316`)

#### Case Study Detail: Problem Statement
* **English Problem Items:**
  1. `"Logistics customers need self-service access to shipment tracking and quote estimation instead of depending on repeated manual support."` (`data/portfolio.ts:L655`)
  2. `"Both Vietnamese-speaking and English-speaking users need access to the same portal experience."` (`data/portfolio.ts:L656`)
  3. `"The solution needed to stay lightweight while still supporting authenticated client-facing flows."` (`data/portfolio.ts:L657`)
* **Vietnamese Problem Items:**
  1. `"Khách hàng logistics cần tự tra cứu shipment và ước tính báo giá thay vì phải hỏi support lặp đi lặp lại."` (`data/portfolio.ts:L1320`)
  2. `"Người dùng Việt Nam và quốc tế đều cần truy cập cùng một portal với trải nghiệm rõ ràng."` (`data/portfolio.ts:L1321`)
  3. `"Giải pháp cần đủ nhẹ nhưng vẫn hỗ trợ các luồng client-facing có xác thực."` (`data/portfolio.ts:L1322`)

#### Case Study Detail: Proposed Solution
* **English Solution Items:**
  1. `"The portal was built as a bilingual Vietnamese and English experience using a JSON dictionary-based localization approach."` (`data/portfolio.ts:L661`)
  2. `"REST API calls were used to support tracking, quote estimation, and client dashboard flows without introducing unnecessary frontend overhead."` (`data/portfolio.ts:L662`)
  3. `"JWT token storage, expiry checks, and authenticated request handling were implemented alongside Vercel rewrites for clean multilingual routes."` (`data/portfolio.ts:L663`)
* **Vietnamese Solution Items:**
  1. `"Portal được xây như một trải nghiệm song ngữ Việt - Anh dựa trên JSON dictionary cho phần localization."` (`data/portfolio.ts:L1326`)
  2. `"REST API được dùng cho tracking, quote estimation và dashboard flow mà không thêm quá nhiều frontend overhead."` (`data/portfolio.ts:L1327`)
  3. `"JWT token storage, expiry check và authenticated request handling được triển khai cùng Vercel rewrites để giữ routing đa ngôn ngữ sạch và thực dụng."` (`data/portfolio.ts:L1328`)

#### Case Study Detail: Role and Responsibilities
* **English Role Items:**
  1. `"Built client-side localization and UI flows for bilingual usage."` (`data/portfolio.ts:L667`)
  2. `"Implemented API client logic and JWT-based session handling."` (`data/portfolio.ts:L668`)
  3. `"Configured clean multilingual routing behavior for the portal structure."` (`data/portfolio.ts:L669`)
  4. `"Helped shape a practical self-service customer portal around real logistics use cases."` (`data/portfolio.ts:L670`)
* **Vietnamese Role Items:**
  1. `"Xây dựng localization và UI flow phía client cho trải nghiệm song ngữ."` (`data/portfolio.ts:L1332`)
  2. `"Triển khai API client logic và JWT-based session handling."` (`data/portfolio.ts:L1333`)
  3. `"Cấu hình routing đa ngôn ngữ gọn gàng cho cấu trúc portal."` (`data/portfolio.ts:L1334`)
  4. `"Hỗ trợ định hình một cổng self-service phù hợp với use case logistics thực tế."` (`data/portfolio.ts:L1335`)

#### Case Study Detail: Technical Highlights (6 Subsections)
1. **JSON-based i18n / JSON-based i18n:**
   * *EN:* `"A dictionary-driven localization approach kept English and Vietnamese copy manageable without introducing a heavier localization stack than the project needed."` (`data/portfolio.ts:L676`)
   * *VI:* `"Cách tiếp cận dictionary-based giúp giữ phần dịch Việt - Anh dễ quản lý mà không phải đưa thêm một localization stack nặng hơn mức cần thiết."` (`data/portfolio.ts:L1341`)
2. **REST API integration / REST API integration:**
   * *EN:* `"Tracking, quote, and dashboard-related flows were connected through API requests rather than tightly coupling the frontend to a monolithic backend view layer."` (`data/portfolio.ts:L680`)
   * *VI:* `"Tracking, quote và dashboard flow được kết nối qua API thay vì gắn chặt frontend vào một backend view layer cứng."` (`data/portfolio.ts:L1345`)
3. **JWT session handling / JWT session handling:**
   * *EN:* `"Token storage, expiry checks, and authenticated request behavior were handled on the client to support protected portal flows."` (`data/portfolio.ts:L684`)
   * *VI:* `"Việc lưu token, kiểm tra hết hạn và authenticated request được xử lý ở client để phục vụ các luồng bảo mật của portal."` (`data/portfolio.ts:L1349`)
4. **Vercel rewrite routing / Vercel rewrite routing:**
   * *EN:* `"Clean multilingual subpaths were supported through practical deployment-side routing configuration."` (`data/portfolio.ts:L688`)
   * *VI:* `"Subpath đa ngôn ngữ sạch được hỗ trợ bằng cấu hình routing thực dụng ở phía deploy."` (`data/portfolio.ts:L1353`)
5. **Shipment tracking UI / Shipment tracking UI:**
   * *EN:* `"The tracking experience was designed to provide clearer status visibility for customers in a self-service format."` (`data/portfolio.ts:L692`)
   * *VI:* `"UI tracking được thiết kế để khách hàng nhìn rõ trạng thái lô hàng hơn theo hướng self-service."` (`data/portfolio.ts:L1357`)
6. **Freight quote estimator / Freight quote estimator:**
   * *EN:* `"Customers could interact with lightweight quote-related workflows instead of relying entirely on manual back-and-forth communication."` (`data/portfolio.ts:L696`)
   * *VI:* `"Người dùng có thể thao tác với các luồng quote gọn nhẹ thay vì phụ thuộc hoàn toàn vào trao đổi thủ công."` (`data/portfolio.ts:L1361`)

#### Case Study Detail: Business Value & Outcomes
* **English Business Value Items:**
  1. `"Reduces repetitive support needs by giving customers direct access to shipment information."` (`data/portfolio.ts:L702`)
  2. `"Improves customer visibility into logistics workflows through self-service tracking."` (`data/portfolio.ts:L703`)
  3. `"Supports bilingual access for Vietnamese and international users."` (`data/portfolio.ts:L704`)
  4. `"Delivers useful portal functionality with a lightweight, practical stack."` (`data/portfolio.ts:L705`)
* **Vietnamese Business Value Items:**
  1. `"Giảm nhu cầu support lặp lại nhờ khách hàng có thể tự xem thông tin shipment."` (`data/portfolio.ts:L1367`)
  2. `"Tăng độ minh bạch cho khách hàng về tiến trình logistics."` (`data/portfolio.ts:L1368`)
  3. `"Hỗ trợ truy cập song ngữ cho người dùng Việt Nam và quốc tế."` (`data/portfolio.ts:L1369`)
  4. `"Mang lại chức năng portal hữu ích với một stack gọn và thực dụng."` (`data/portfolio.ts:L1370`)

#### Case Study Detail: Navigation, CTAs & Links
* **Back Label:** EN: `"Back to projects"` | VI: `"Quay lại danh sách dự án"`
* **Contact CTA Title:** EN: `"Discuss a similar project"` | VI: `"Trao đổi về dự án tương tự"`
* **Contact CTA Description:** 
  * *EN:* `"If you need a bilingual customer-facing portal with API integration and session-aware flows, this is the kind of implementation direction I can help with."`
  * *VI:* `"Nếu bạn cần một portal song ngữ cho khách hàng với API integration và luồng xác thực rõ ràng, đây là hướng triển khai tôi có thể hỗ trợ."`
* **Contact CTA Label:** EN: `"Go to contact form"` | VI: `"Đi tới form liên hệ"`
* **Preview Destination:** `#contact` (Label EN: `"Discuss Demo"`, Label VI: `"Trao đổi demo"`)
* **Source Destination:** `#contact` (Label EN: `"Source on request"`, Label VI: `"Mã nguồn theo yêu cầu"`)
* **Case Study Metadata:**
  * Title (EN): `"UniWave Customer Portal Case Study"`
  * Title (VI): `"Case study UniWave Customer Portal"`
  * Description (EN): `"Bilingual case study for UniWave Customer Portal, a lightweight Vietnamese and English logistics portal with REST API integration, JWT handling, and clean Vercel routing."`
  * Description (VI): `"Case study song ngữ cho UniWave Customer Portal, portal logistics Việt - Anh với REST API integration, JWT handling và routing sạch trên Vercel."`
  * Keywords: `["UniWave Customer Portal", "bilingual client portal", "REST API integration", "JWT portal", "Vercel rewrites", "logistics customer portal"]`

---

### 6.4 Historical / Archived Projects (Replaced in Release R1)

In early versions of the portfolio (prior to Release R1 documented in `docs/PORTFOLIO_R1_REAL_PROJECTS_AUDIT_REPORT.md` and `docs/PORTFOLIO_R0_DEEP_AUDIT_REPORT.md`), three placeholder projects were initially scaffolded:

1. **Frame Commerce:**
   * *Category:* Web + Systems
   * *Stack:* Next.js, TypeScript, Node.js, PostgreSQL, Redis, Stripe
   * *Placeholder Description:* `"A premium commerce platform designed around fast storefront performance, structured operations, and an internal workflow layer..."`
   * *Placeholder Impact:* `"Reduced operational friction, clarified ownership across the product flow..."`
   * *Classification:* **ARCHIVED / TEMPLATE PLACEHOLDER**. Replaced by UniWave Go Freight.
2. **Pulseboard:**
   * *Category:* Product Dashboard
   * *Stack:* React, Next.js, Tailwind CSS, Data Viz, API Design, Auth
   * *Placeholder Description:* `"An operations workspace for reporting, approvals, and analytics that turns scattered internal workflows into structured operational tools."`
   * *Placeholder Impact:* `"Sharpened decision speed, reduced context switching..."`
   * *Classification:* **ARCHIVED / TEMPLATE PLACEHOLDER**. Replaced by Truyền Thuyết Champong Brand Portal.
3. **Northstar Mobile:**
   * *Category:* Mobile Product
   * *Stack:* React Native, Expo, TypeScript, Realtime Sync, Offline Support, Testing
   * *Placeholder Description:* `"A mobile-first product experience shaped around responsive task flow, reliable synchronization, and clear interaction hierarchy."`
   * *Placeholder Impact:* `"Lowered repeat-task friction and improved product continuity..."`
   * *Classification:* **ARCHIVED / TEMPLATE PLACEHOLDER**. Replaced by UniWave Customer Portal.

---

## 07. COMPLETE PAGE-BY-PAGE CONTENT MAP

### 7.1 Route Inventory Overview
The application consists of 8 concrete localized page URLs:
1. `GET /en` (English Homepage)
2. `GET /vi` (Vietnamese Homepage)
3. `GET /en/projects/uniwave-go-freight` (UniWave Go Freight Detail - English)
4. `GET /vi/projects/uniwave-go-freight` (UniWave Go Freight Detail - Vietnamese)
5. `GET /en/projects/truyen-thuyet-champong` (Truyền Thuyết Champong Detail - English)
6. `GET /vi/projects/truyen-thuyet-champong` (Truyền Thuyết Champong Detail - Vietnamese)
7. `GET /en/projects/uniwave-customer-portal` (UniWave Customer Portal Detail - English)
8. `GET /vi/projects/uniwave-customer-portal` (UniWave Customer Portal Detail - Vietnamese)
Plus:
9. `GET /` (Redirects to `/en`)
10. `POST /api/contact` (Contact Form Submission Handler)
11. `GET /robots.txt` (Robots handler)
12. `GET /sitemap.xml` (Sitemap XML handler)

---

### 7.2 Page 1 & 2: Homepage (`/en` and `/vi`)
* **Route Path:** `/[locale]` (`app/[locale]/page.tsx:L1-L48`)
* **Page Titles:**
  * EN: `"Billy Tran | Software Engineer"`
  * VI: `"Billy Tran | Kỹ sư Phần mềm"`
* **Page Structure in Order:**
  1. `<SiteBackdrop />`: Ambient gradient radial lighting and geometric noise.
  2. `<SiteHeader />`: Sticky header with brand name, tagline, availability status, desktop/mobile navigation links, language toggle, and "Let's Talk" CTA.
  3. `<main id="main-content">`: Main content wrapper with accessibility label (`"Billy Tran portfolio"` / `"Trang thông tin Billy Tran"`).
     * Section 1: `<HeroSection />` (`id="top"`, `aria-labelledby="hero-title"`)
     * Section 2: `<AboutSection />` (`id="about"`, `labelledBy="about-title"`)
     * Section 3: `<TechStackSection />` (`id="tech-stack"`, `labelledBy="tech-stack-title"`)
     * Section 4: `<FeaturedProjectsSection />` (`id="featured-projects"`, `labelledBy="featured-projects-title"`)
     * Section 5: `<JourneySection />` (`id="journey"`, `labelledBy="journey-title"`)
     * Section 6: `<ServicesSection />` (`id="services"`, `labelledBy="services-title"`)
     * Section 7: `<ContactSection />` (`id="contact"`, `labelledBy="contact-title"`)
  4. `<Footer />`: Semantic footer with copyright, brand summary, and anchor links.

#### Ordered Section-by-Section Content on Homepage
* **Section 1: Hero Section (`#top`):**
  * Eyebrow: `"Independent Engineer / Billy Tran"` / `"Lập trình viên Độc lập / Billy Tran"`
  * Role Badges: `["Fullstack Web Developer", "Next.js Developer", "Business Web Systems Builder"]`
  * Primary Headline: `"Full-stack developer building business-ready"` (Lead) + `"web systems, dashboards, and client portals."` (Accent Gradient)
  * Description: Narrative paragraph introducing practical web products, clean interfaces, and maintainable backend logic.
  * Primary CTA Button: `"View Real Projects"` / `"Xem Dự án Thực tế"` $\rightarrow$ `#featured-projects`
  * Secondary CTA Button: `"Start a Conversation"` / `"Bắt đầu cuộc trao đổi"` $\rightarrow$ `#contact`
  * Availability Pill: `"Open to remote web development roles, freelance projects, and business platform builds."` / `"Sẵn sàng nhận các vị trí full-stack remote, dự án freelance và phát triển hệ thống doanh nghiệp."`
  * Strips (Feature Highlights):
    1. `"Next.js & ASP.NET Core MVC systems"` / `"Hệ thống Next.js & ASP.NET Core MVC"`
    2. `"Database designs & secure data flows"` / `"Thiết kế cơ sở dữ liệu & luồng dữ liệu bảo mật"`
    3. `"Bilingual UX & admin dashboard builds"` / `"Trải nghiệm người dùng song ngữ & dashboard quản trị"`
  * Metrics Grid (3 DL Cards):
    * Metric 1: Label: `"Craft"` / `"Kỹ nghệ"`, Value: `"Practical interfaces backed by clear business logic"` / `"Giao diện thực tế được củng cố bởi logic kinh doanh rõ ràng"`
    * Metric 2: Label: `"Range"` / `"Năng lực"`, Value: `"Next.js, ASP.NET Core, PostgreSQL, and API delivery"` / `"Phát triển Next.js, ASP.NET Core, PostgreSQL và API"`
    * Metric 3: Label: `"Mode"` / `"Phương châm"`, Value: `"Production-minded builder focused on operational value"` / `"Tập trung tạo ra giá trị vận hành thực tế cho sản phẩm"`
  * Orbit Card Box:
    * 3D Mark Stage: Interactive WebGL procedural glass "B" glyph with pointer tilt and particle motes.
    * Eyebrow: `"Signature Focus"` / `"Trọng tâm Kỹ nghệ"`
    * Title: `"Calm systems. Sharp execution. Product continuity."` / `"Hệ thống tối giản. Thực thi sắc sảo. Sản phẩm đồng nhất."`
    * Description: Narrative focusing on precision and backend rigor.
    * Chips (4 items): `"Admin dashboards"`, `"Booking systems"`, `"Client portals"`, `"Bilingual UX"`
    * Hardcoded Floating Badges (Desktop only, `hero-orbit.tsx:L24-L49`):
      1. `"Architecture"`: `"Systems that stay readable as product scope expands."`
      2. `"Interface Craft"`: `"Strong visual restraint with clearer interaction rhythm."`
      3. `"Mobile Delivery"`: `"Product continuity carried cleanly into the app surface."`

* **Section 2: About Section (`#about`):**
  * Eyebrow: `"About"` / `"Giới thiệu"`
  * Title: Statement focusing on practical systems for real business workflows.
  * Description: Summary of recent work in logistics, restaurants, and admin tools.
  * Bio Paragraphs: 2 paragraphs discussing TypeScript, C#, PostgreSQL, Cloudinary, Resend, and security.
  * Pillars Grid (4 Cards):
    * 01: `"Fullstack Development"` / `"Phát triển Fullstack"`
    * 02: `"Business Workflows"` / `"Quy trình Doanh nghiệp"`
    * 03: `"System Integration"` / `"Tích hợp Hệ thống"`
    * 04: `"Performance & SEO"` / `"Hiệu năng & SEO"`
  * Role Tags: `["Fullstack Web Developer", "Next.js Developer", "Business Web Systems Builder"]`

* **Section 3: Tech Stack Section (`#tech-stack`):**
  * Eyebrow: `"Tech Stack"` / `"Công nghệ"`
  * Title: `"A modern toolkit across frontend, backend, database, and integrations."` / `"Bộ công cụ hiện đại từ frontend, backend, cơ sở dữ liệu đến các dịch vụ tích hợp."`
  * Description: Toolkit organized for clarity and operational maintainability.
  * Focused Tools Subhead: `"{count} focused tools"` / `"{count} công cụ cốt lõi"`
  * 6 Tech Group Cards:
    1. Frontend (7 tools)
    2. Backend (7 tools)
    3. Database & ORM (5 tools)
    4. Auth & Security (5 tools)
    5. Integrations (6 tools)
    6. Product Delivery (6 tools)

* **Section 4: Featured Projects Section (`#featured-projects`):**
  * Eyebrow: `"Featured Projects"` / `"Dự án Nổi bật"`
  * Title: `"Selected web platforms and operations systems built for real-world utility."` / `"Các nền tảng web và hệ thống vận hành chọn lọc được xây dựng cho nhu cầu thực tế."`
  * Description: Production-oriented web applications featuring structured backend logic.
  * 3 Project Articles:
    * Project 1 (Full Width): UniWave Go Freight $\rightarrow$ Links to Case Study & Demo Dialogue
    * Project 2 (Half Width): Truyền Thuyết Champong Brand Portal $\rightarrow$ Links to Case Study & Demo Dialogue
    * Project 3 (Half Width): UniWave Customer Portal $\rightarrow$ Links to Case Study & Demo Dialogue

* **Section 5: Journey Section (`#journey`):**
  * Eyebrow: `"Journey"` / `"Hành trình"`
  * Title: Trajectory centered on product depth, technical range, and useful delivery.
  * Description: Sequential timeline framing capabilities and product judgment.
  * Timeline Milestones (4 Ordered Items):
    * Phase 01: `"Business Website & Backend Foundations"` | Tag: `"ASP.NET Core & Database"`
    * Phase 02: `"Modern Full-Stack Operations Systems"` | Tag: `"Next.js & Strict Security"`
    * Phase 03: `"Client Portals & Bilingual Product Experience"` | Tag: `"i18n & API Integration"`
    * Phase 04: `"Current Direction"` | Tag: `"Business Web Systems"`

* **Section 6: Services Section (`#services`):**
  * Eyebrow: `"What I Build"` / `"Dịch vụ cung cấp"`
  * Title: Delivery across interface, database, and workflows.
  * Description: Tuned for teams needing practical, clean web platforms.
  * 4 Service Offering Cards:
    1. `"Business Web Applications"` (Tag: `"Brand Platforms + Booking"`) — 3 points
    2. `"Full-Stack Dashboards"` (Tag: `"Operations + CRUD Systems"`) — 3 points
    3. `"Client Portals & Integrations"` (Tag: `"Authenticated + Bilingual UX"`) — 3 points
    4. `"Maintenance & Product Polish"` (Tag: `"Debugging + Refactoring"`) — 3 points

* **Section 7: Contact Section (`#contact`):**
  * Eyebrow: `"Contact"` / `"Liên hệ"`
  * Title: Direct call for web applications, dashboards, or business workflows.
  * Description: Remote full-stack roles, freelance builds, and collaboration invite.
  * Direct CTAs:
    * Primary CTA: `"Email Billy"` / `"Gửi Email cho Billy"` $\rightarrow$ `mailto:tranbao64416@gmail.com`
    * Secondary CTA: `"View highlighted work"` / `"Xem các dự án nổi bật"` $\rightarrow$ `#featured-projects`
  * Direct Contact Channels (Address List):
    1. Email: `tranbao64416@gmail.com`
    2. GitHub: `github.com/BillNotAGamer`
    3. LinkedIn: `linkedin.com/in/bảo-trần-2171a5260`
  * Collaboration Note Box: Title: `"Collaboration Note"`, Text: Openness to remote full-stack roles.
  * Contact Form Card (`<ContactForm />`):
    * Form Eyebrow: `"Project Brief"` / `"Trao đổi dự án"`
    * Form Title: `"Send a direct message"` / `"Gửi tin nhắn trực tiếp"`
    * Form Description: Brief request context.
    * 6 Active Fields + 1 Honeypot Field (`website`).
    * Submit Button: `"Send message"` / `"Submitting..."` (`"Gửi tin nhắn"` / `"Đang gửi..."`)
    * Privacy Note: Notice that messages are routed directly through a secure server-side endpoint.

---

### 7.3 Pages 3–8: Project Detail Case Study Pages
* **Route Path:** `/[locale]/projects/[slug]` (`app/[locale]/projects/[slug]/page.tsx:L1-L476`)
* **Static URL Combinations:**
  * `/en/projects/uniwave-go-freight`
  * `/vi/projects/uniwave-go-freight`
  * `/en/projects/truyen-thuyet-champong`
  * `/vi/projects/truyen-thuyet-champong`
  * `/en/projects/uniwave-customer-portal`
  * `/vi/projects/uniwave-customer-portal`
* **Common Structure of Case Study Pages:**
  1. `<SiteBackdrop />`
  2. `<SiteHeader />`
  3. `<main id="main-content">` with aria-label:
     * **Hero Banner Section:** Eyebrow (`"Project Detail"`), category tag, impact tag, project title (`<h1>`), short description, complete tech stack tag list, Back button (`"Back to projects"` $\rightarrow$ `#featured-projects`), Contact button (`"Go to contact form"` $\rightarrow$ `#contact`), and Impact Spotlight card with Preview and Source link buttons.
     * **Section 1: Overview (`#project-overview`):** Section pill, Overview heading, 3 full paragraphs, and Key Features list card.
     * **Section 2: Problem & Solution (`#project-problem-solution`):** Section pill, heading (`"Problem and Solution"` / `"Bài toán và giải pháp"`), 2-column comparison cards displaying Problem bullet list and Solution bullet list.
     * **Section 3: Role & Technical Highlights (`#project-role-tech`):** Section pill, heading (`"Role and Technical Highlights"` / `"Vai trò và điểm nổi bật kỹ thuật"`), 2-column layout displaying Developer Role bullet list and a grid of 5 or 6 Technical Highlight cards (each with title and description).
     * **Section 4: Business Value & Tech Stack (`#project-value-stack`):** Section pill, heading (`"Business Value and Stack"` / `"Giá trị và công nghệ"`), 2-column layout displaying Business Value bullet list and Tech Stack tag cloud.
     * **Section 5: Project Gallery (`#project-gallery`):** Rendered conditionally when `project.images.length > 0`. (Currently unrendered across all 3 projects as images arrays are empty `[]`).
     * **Section 6: Contact CTA Card (`#project-contact-cta`):** Full-width spotlight callout featuring contact CTA title, description, and action buttons.
  4. `<Footer />`

---

## 08. NAVIGATION, CONTACT & SOCIAL LINKS

### 8.1 Public Links Inventory

| Link Label | Exact Target Destination | Protocol / Type | Behavior | Location in Source | Status / Operational Flag |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Email Billy** | `mailto:tranbao64416@gmail.com` | `mailto:` | Opens default email client | `data/portfolio.ts:L817`, `components/sections/contact-section.tsx:L41` | **ACTIVE** (Direct functional contact channel) |
| **GitHub** | `https://github.com/BillNotAGamer` | `https://` | External tab (`target="_blank"`, `rel="noreferrer"`) | `data/portfolio.ts:L822`, `components/sections/contact-section.tsx:L70` | **ACTIVE** (Verified public profile) |
| **LinkedIn** | `https://www.linkedin.com/in/bảo-trần-2171a5260` | `https://` | External tab (`target="_blank"`, `rel="noreferrer"`) | `data/portfolio.ts:L827`, `components/sections/contact-section.tsx:L70` | **ACTIVE** (Contains non-ASCII Unicode slug) |
| **Nav: About** | `/[locale]#about` | Internal Anchor | Smooth scroll to `#about` | `data/portfolio.ts:L238`, `components/sections/site-header.tsx:L65` | **ACTIVE** |
| **Nav: Stack** | `/[locale]#tech-stack` | Internal Anchor | Smooth scroll to `#tech-stack` | `data/portfolio.ts:L239`, `components/sections/site-header.tsx:L65` | **ACTIVE** |
| **Nav: Projects** | `/[locale]#featured-projects`| Internal Anchor | Smooth scroll to `#featured-projects`| `data/portfolio.ts:L240`, `components/sections/site-header.tsx:L65` | **ACTIVE** |
| **Nav: Journey** | `/[locale]#journey` | Internal Anchor | Smooth scroll to `#journey` | `data/portfolio.ts:L241`, `components/sections/site-header.tsx:L65` | **ACTIVE** |
| **Nav: Services** | `/[locale]#services` | Internal Anchor | Smooth scroll to `#services` | `data/portfolio.ts:L242`, `components/sections/site-header.tsx:L65` | **ACTIVE** |
| **Nav: Contact** | `/[locale]#contact` | Internal Anchor | Smooth scroll to `#contact` | `data/portfolio.ts:L243`, `components/sections/site-header.tsx:L65` | **ACTIVE** |
| **Header CTA** | `/[locale]#contact` | Internal Anchor | Smooth scroll to `#contact` | `data/portfolio.ts:L234`, `components/sections/site-header.tsx:L87` | **ACTIVE** |
| **Hero CTA 1** | `/[locale]#featured-projects`| Internal Anchor | Smooth scroll to `#featured-projects`| `data/portfolio.ts:L251`, `components/sections/hero-section.tsx:L70` | **ACTIVE** |
| **Hero CTA 2** | `/[locale]#contact` | Internal Anchor | Smooth scroll to `#contact` | `data/portfolio.ts:L252`, `components/sections/hero-section.tsx:L73` | **ACTIVE** |
| **Case Study 1** | `/[locale]/projects/uniwave-go-freight` | Internal Route | Navigation to Case Study | `data/portfolio.ts:L391`, `featured-projects-section.tsx:L36` | **ACTIVE** |
| **Case Study 2** | `/[locale]/projects/truyen-thuyet-champong` | Internal Route | Navigation to Case Study | `data/portfolio.ts:L504`, `featured-projects-section.tsx:L36` | **ACTIVE** |
| **Case Study 3** | `/[locale]/projects/uniwave-customer-portal` | Internal Route | Navigation to Case Study | `data/portfolio.ts:L618`, `featured-projects-section.tsx:L36` | **ACTIVE** |
| **Project 1 Demo**| `/[locale]#contact` | Internal Anchor | Scroll to Contact | `data/portfolio.ts:L416`, `app/[locale]/projects/[slug]/page.tsx:L194` | **HONEST PLACEHOLDER** (Label: "Discuss Demo") |
| **Project 1 Repo**| `/[locale]#contact` | Internal Anchor | Scroll to Contact | `data/portfolio.ts:L418`, `app/[locale]/projects/[slug]/page.tsx:L197` | **HONEST PLACEHOLDER** (Label: "Source on request") |
| **Project 2 Demo**| `/[locale]#contact` | Internal Anchor | Scroll to Contact | `data/portfolio.ts:L526`, `app/[locale]/projects/[slug]/page.tsx:L194` | **HONEST PLACEHOLDER** (Label: "Discuss Demo") |
| **Project 2 Repo**| `/[locale]#contact` | Internal Anchor | Scroll to Contact | `data/portfolio.ts:L528`, `app/[locale]/projects/[slug]/page.tsx:L197` | **HONEST PLACEHOLDER** (Label: "Source on request") |
| **Project 3 Demo**| `/[locale]#contact` | Internal Anchor | Scroll to Contact | `data/portfolio.ts:L640`, `app/[locale]/projects/[slug]/page.tsx:L194` | **HONEST PLACEHOLDER** (Label: "Discuss Demo") |
| **Project 3 Repo**| `/[locale]#contact` | Internal Anchor | Scroll to Contact | `data/portfolio.ts:L642`, `app/[locale]/projects/[slug]/page.tsx:L197` | **HONEST PLACEHOLDER** (Label: "Source on request") |
| **Language Toggle**| `/[other-locale]#{currentHash}` | Client Route | Preserves hash and switches locale | `components/ui/language-switcher.tsx:L36` | **ACTIVE** |
| **Skip to Content**| `#main-content` | Internal A11y Anchor| Skips navigation focus to `<main>` | `app/[locale]/layout.tsx:L93` | **ACTIVE** |

### 8.2 Broken, Placeholder & Outdated Link Analysis
1. **Demo & Repository Placeholders:** The portfolio contains **zero external URLs for live projects or GitHub source repositories**. Every project card and case study view explicitly wires `previewHref` and `sourceHref` to `#contact`. While honest (labeled "Discuss Demo" and "Source on request"), this means no verifiable public demo URLs exist.
2. **LinkedIn Unicode Encoding:** The LinkedIn URL contains raw non-ASCII Vietnamese diacritics: `https://www.linkedin.com/in/bảo-trần-2171a5260`. In certain legacy browsers or plain-text environments, unencoded Unicode can fail to resolve or copy cleanly as `b%E1%BA%A3o-tr%E1%BA%A7n-2171a5260`.
3. **No Social Handles for Twitter/X, Behance, or Dribbble:** No design or developer social profiles other than GitHub and LinkedIn are present.

---

## 09. VISUAL & MEDIA ASSET MANIFEST

### 9.1 Asset Inventory Table

| Asset Path (Relative to Root) | File Name | Asset Type | File Size | Associated Section / Feature | Active Status | Alt Text / Description |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `app/favicon.ico` | `favicon.ico` | ICO (Multi-res) | 25,931 bytes | Browser Tab Icon | **ACTIVE** | Favicon icon |
| `components/ui/signature-sprite.tsx` | `#signature-glyph` | SVG Symbol | Inline JSX | Header, Hero, Cards, Footer | **ACTIVE** | Monogram mark ("B" glyph) |
| `components/ui/signature-sprite.tsx` | `#signature-blueprint` | SVG Symbol | Inline JSX | Hero, Projects, Contact Backdrop | **ACTIVE** | Decorative technical blueprint |
| `docs/audit/phase-3-screenshots/01-mark-at-rest.png` | `01-mark-at-rest.png` | PNG Image | 100,539 bytes | 3D Hero Mark Audit | **ARCHIVED DOC** | Mark resting 3/4 pose |
| `docs/audit/phase-3-screenshots/02-mark-pointer-top-left.png` | `02-mark-pointer-top-left.png`| PNG Image | 102,408 bytes | 3D Hero Mark Audit | **ARCHIVED DOC** | Pointer top-left reaction |
| `docs/audit/phase-3-screenshots/03-mark-pointer-bottom-right.png`| `03-mark-pointer-bottom-right.png`| PNG Image | 98,827 bytes | 3D Hero Mark Audit | **ARCHIVED DOC** | Pointer bottom-right reaction |
| `docs/audit/phase-3-screenshots/04-fallback-static-svg.png` | `04-fallback-static-svg.png` | PNG Image | 77,419 bytes | 3D Hero Mark Audit | **ARCHIVED DOC** | Static SVG fallback |
| `docs/audit/phase-3-screenshots/05-hero-desktop-above-the-fold.png`| `05-hero-desktop-above-the-fold.png`| PNG Image | 199,473 bytes | Hero Section Audit | **ARCHIVED DOC** | Above-the-fold 1440 desktop |
| `docs/audit/phase-3-screenshots/06-mobile-reduced-tier.png` | `06-mobile-reduced-tier.png` | PNG Image | 134,845 bytes | Mobile Tier Audit | **ARCHIVED DOC** | Mobile 412 viewport |
| `docs/audit/phase-3-screenshots/07-reduced-motion.png` | `07-reduced-motion.png` | PNG Image | 88,432 bytes | A11y Audit | **ARCHIVED DOC** | Reduced motion rendering |
| `docs/audit/phase-3-screenshots/08-javascript-disabled.png` | `08-javascript-disabled.png` | PNG Image | 84,334 bytes | A11y Audit | **ARCHIVED DOC** | Zero-JS server HTML state |
| `docs/audit/phase-3-1-screenshots/01-fold-1920x1080.png` | `01-fold-1920x1080.png` | PNG Image | 289,865 bytes | Viewport Audit | **ARCHIVED DOC** | Desktop 1920x1080 layout |
| `docs/audit/phase-3-1-screenshots/02-fold-1440x900.png` | `02-fold-1440x900.png` | PNG Image | 215,648 bytes | Viewport Audit | **ARCHIVED DOC** | Desktop 1440x900 layout |
| `docs/audit/phase-3-1-screenshots/03-fold-1280x800.png` | `03-fold-1280x800.png` | PNG Image | 187,422 bytes | Viewport Audit | **ARCHIVED DOC** | Desktop 1280x800 layout |
| `docs/audit/phase-3-1-screenshots/04-fold-1024x768.png` | `04-fold-1024x768.png` | PNG Image | 154,231 bytes | Viewport Audit | **ARCHIVED DOC** | Tablet 1024x768 layout |
| `docs/audit/phase-3-1-screenshots/05-orbit-1440-3d.png` | `05-orbit-1440-3d.png` | PNG Image | 148,930 bytes | Hero Orbit Audit | **ARCHIVED DOC** | Orbit 3D canvas render |
| `docs/audit/phase-3-1-screenshots/06-orbit-1440-static-fallback.png`| `06-orbit-1440-static-fallback.png`| PNG Image | 118,521 bytes | Hero Orbit Audit | **ARCHIVED DOC** | Orbit fallback render |
| `docs/audit/phase-3-1-screenshots/07-header-1280.png` | `07-header-1280.png` | PNG Image | 42,109 bytes | Header Audit | **ARCHIVED DOC** | Header row at 1280px |
| `docs/audit/phase-3-1-screenshots/08-header-1440.png` | `08-header-1440.png` | PNG Image | 45,618 bytes | Header Audit | **ARCHIVED DOC** | Header row at 1440px |
| `docs/audit/phase-3-1-screenshots/09-card-768.png` | `09-card-768.png` | PNG Image | 92,341 bytes | Responsive Card Audit | **ARCHIVED DOC** | Card scaling at 768px |
| `docs/audit/phase-3-1-screenshots/10-card-412.png` | `10-card-412.png` | PNG Image | 81,209 bytes | Responsive Card Audit | **ARCHIVED DOC** | Card scaling at 412px |
| `docs/audit/phase-3-1-screenshots/11-card-360.png` | `11-card-360.png` | PNG Image | 74,832 bytes | Responsive Card Audit | **ARCHIVED DOC** | Card scaling at 360px |
| `docs/audit/phase-3-2-screenshots/01-header-1024-before.png` | `01-header-1024-before.png` | PNG Image | 41,203 bytes | Header Audit | **ARCHIVED DOC** | Header overflow defect |
| `docs/audit/phase-3-2-screenshots/02-header-1024.png` | `02-header-1024.png` | PNG Image | 40,891 bytes | Header Audit | **ARCHIVED DOC** | Header single line fix |
| `docs/audit/phase-3-2-screenshots/03-header-1152.png` | `03-header-1152.png` | PNG Image | 43,112 bytes | Header Audit | **ARCHIVED DOC** | Header at 1152px |
| `docs/audit/phase-3-2-screenshots/04-header-1279.png` | `04-header-1279.png` | PNG Image | 44,520 bytes | Header Audit | **ARCHIVED DOC** | Header at 1279px |
| `docs/audit/phase-3-2-screenshots/05-fold-1920x1080.png` | `05-fold-1920x1080.png` | PNG Image | 291,012 bytes | Fold Tuning Audit | **ARCHIVED DOC** | Tuned fold 1920px |
| `docs/audit/phase-3-2-screenshots/06-fold-1440x900.png` | `06-fold-1440x900.png` | PNG Image | 218,401 bytes | Fold Tuning Audit | **ARCHIVED DOC** | Tuned fold 1440px |
| `docs/audit/phase-3-2-screenshots/07-orbit-1440-before-rest-pose.png`| `07-orbit-1440-before-rest-pose.png`| PNG Image | 146,732 bytes | 3D Tuning Audit | **ARCHIVED DOC** | 3D mark flat angle |
| `docs/audit/phase-3-2-screenshots/08-orbit-1440-after-rest-pose.png`| `08-orbit-1440-after-rest-pose.png`| PNG Image | 152,190 bytes | 3D Tuning Audit | **ARCHIVED DOC** | 3D mark 3/4 pose |
| `docs/audit/phase-3-2-screenshots/09-hero-412-mobile.png` | `09-hero-412-mobile.png` | PNG Image | 136,419 bytes | Mobile Tuning Audit | **ARCHIVED DOC** | Tuned mobile hero |

### 9.2 Analysis of Missing & Orphaned Assets
* **Public Directory Absent:** There is no `public/` directory in the repository working tree. All default starter icons have been purged.
* **Project Images Empty:** The `project.images` property for every project in `data/portfolio.ts` evaluates to an empty array `[]`. The `ProjectImage` type definition carries the explicit comment: `/** Shape the planned screenshot upload feature will populate. */` (`data/portfolio.ts:L25-L31`).
* **Profile Photo / Headshot:** Zero profile pictures or photographic portraits of Billy Tran exist anywhere in the codebase.
* **Resume PDF:** No downloadable resume document (e.g. `resume.pdf` or `cv.pdf`) is present in the repository.

---

## 10. SEO & METADATA INVENTORY

### 10.1 Site-Wide SEO & Layout Metadata
Root-level metadata is dynamically synthesized through Next.js `generateMetadata` in `app/[locale]/layout.tsx:L15-L51`:

```ts
// Source: app/[locale]/layout.tsx:L19-L50
{
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: data.metadata.title,
    template: `%s | ${data.header.brandName}`,
  },
  description: data.metadata.description,
  keywords: data.metadata.keywords,
  applicationName: `${data.header.brandName} Portfolio`,
  category: "technology",
  openGraph: {
    title: data.metadata.title,
    description: data.metadata.description,
    siteName: `${data.header.brandName} Portfolio`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: data.metadata.title,
    description: data.metadata.description,
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    languages: {
      en: "/en",
      vi: "/vi",
    },
  },
}
```

#### Localized Default Meta Values
* **English (`/en`):**
  * Title: `"Billy Tran | Software Engineer"`
  * Description: `"Premium portfolio website for Billy Tran, a software engineer building fullstack web platforms, mobile applications, and scalable digital products."`
  * Keywords: `["Billy Tran", "Software Engineer", "Fullstack Web Developer", "Mobile Developer", "Next.js Portfolio"]`
* **Vietnamese (`/vi`):**
  * Title: `"Billy Tran | Kỹ sư Phần mềm"`
  * Description: `"Trang web portfolio cao cấp của Billy Tran, kỹ sư phần mềm chuyên xây dựng hệ thống web full-stack, ứng dụng di động và các sản phẩm kỹ thuật số có khả năng mở rộng."`
  * Keywords: `["Billy Tran", "Kỹ sư phần mềm", "Lập trình viên Fullstack", "Lập trình di động", "Next.js Portfolio"]`

### 10.2 Project Case Study Metadata
Each project detail view generates dedicated page-level metadata in `app/[locale]/projects/[slug]/page.tsx:L78-L108`:
* **UniWave Go Freight:**
  * Title (EN): `"UniWave Go Freight Case Study | Billy Tran"`
  * Title (VI): `"Case study UniWave Go Freight | Billy Tran"`
  * Description (EN): `"Bilingual case study for UniWave Go Freight, a full-stack logistics operations system built with Next.js, TypeScript, PostgreSQL, Drizzle ORM, and Better Auth."`
  * Description (VI): `"Case study song ngữ cho UniWave Go Freight, hệ thống vận hành logistics full-stack xây bằng Next.js, TypeScript, PostgreSQL, Drizzle ORM và Better Auth."`
  * Canonical (EN): `/en/projects/uniwave-go-freight`
  * Canonical (VI): `/vi/projects/uniwave-go-freight`
  * OpenGraph Type: `"article"`
* **Truyền Thuyết Champong Brand Portal:**
  * Title (EN): `"Truyền Thuyết Champong Brand Portal Case Study | Billy Tran"`
  * Title (VI): `"Case study Truyền Thuyết Champong Brand Portal | Billy Tran"`
  * Description (EN): `"Bilingual case study for Truyền Thuyết Champong Brand Portal, a restaurant platform combining public brand pages, reservation logic, admin workflows, Cloudinary, and Resend."`
  * Canonical (EN): `/en/projects/truyen-thuyet-champong`
  * Canonical (VI): `/vi/projects/truyen-thuyet-champong`
* **UniWave Customer Portal:**
  * Title (EN): `"UniWave Customer Portal Case Study | Billy Tran"`
  * Title (VI): `"Case study UniWave Customer Portal | Billy Tran"`
  * Description (EN): `"Bilingual case study for UniWave Customer Portal, a lightweight Vietnamese and English logistics portal with REST API integration, JWT handling, and clean Vercel routing."`
  * Canonical (EN): `/en/projects/uniwave-customer-portal`
  * Canonical (VI): `/vi/projects/uniwave-customer-portal`

### 10.3 Robots and Sitemap Configuration
* **Robots Configuration (`app/robots.ts:L4-L14`):**
  * User-Agent: `*`
  * Allow: `/`
  * Sitemap: `${baseUrl}/sitemap.xml`
* **Sitemap Generation (`app/sitemap.ts:L6-L32`):**
  * `/en`: Priority `1.0`, Change frequency: `"monthly"`
  * `/vi`: Priority `0.8`, Change frequency: `"monthly"`
  * All 6 project detail routes (`/[locale]/projects/[slug]`): Priority `0.75`, Change frequency: `"monthly"`.

### 10.4 SEO Gaps & Vulnerabilities
1. **Missing `NEXT_PUBLIC_SITE_URL` Environment Fallback:** In `lib/site-url.ts:L1`, when neither `NEXT_PUBLIC_SITE_URL` nor `VERCEL_PROJECT_PRODUCTION_URL` is configured, `getSiteUrl()` defaults to `http://localhost:3000`. This would cause production sitemaps and OpenGraph tags to reference `localhost`.
2. **Missing Social Share OpenGraph Images:** Although `summary_large_image` is declared, no `og:image` URL is specified in `generateMetadata`. Social shares on LinkedIn, Twitter, or Facebook will display without a thumbnail banner.

---

## 11. LOCALIZATION & LANGUAGE VARIANTS

### 11.1 Localization Architecture
* **Supported Locales:** `en` (English) and `vi` (Vietnamese).
* **Default Locale:** `en` (`lib/locales.ts:L5`).
* **Routing Strategy:** Path prefixing via App Router segment `app/[locale]/...`.
* **State Preservation:** The client-side language switcher (`components/ui/language-switcher.tsx`) dynamically parses current pathname segments and concatenates `window.location.hash`, allowing users to switch languages while staying anchored to the exact section or project detail view.

### 11.2 Translation Parity & Consistency Audit
The data model in `data/portfolio.ts` achieves **100% dictionary completeness between English and Vietnamese**. Every key, array, pillar, metric, and contact error string has a corresponding Vietnamese translation.

#### Identified Localization Gaps (Hardcoded Source Strings)
Despite dictionary parity, three minor hardcoded English text leaks exist in UI components:
1. **Hero Orbit Floating Badges (`components/ui/hero-orbit.tsx:L24-L49`):**
   * The three floating cards ("Architecture", "Interface Craft", "Mobile Delivery" and their copy) are declared as a hardcoded static `const floatingCards` in English. When viewing `/vi`, these badges remain in English.
2. **Language Switcher Emoji & Code (`components/ui/language-switcher.tsx:L50-L53`):**
   * Displays the literal string `🌐 EN` or `🌐 VI`.
3. **Contact Form Honeypot Label (`components/sections/contact-form.tsx:L446`):**
   * The visually hidden honeypot label is hardcoded to `<label htmlFor={websiteId}>Website</label>` in both locales.

---

## 12. TESTIMONIALS, SERVICES & ADDITIONAL PROFESSIONAL CONTENT

### 12.1 Commercial Service Offerings
The repository outlines 4 distinct client-facing service packages in `data/portfolio.ts:L766-L805` & `L1430-L1470`:

1. **Business Web Applications (Nền tảng Thương hiệu + Đặt lịch):**
   * *Description (EN):* `"Landing pages, brand websites, booking flows, and content workflows designed for customer conversion and operational utility."`
   * *Description (VI):* `"Trang giới thiệu, website thương hiệu, luồng đặt bàn/đặt lịch hẹn và quy trình quản lý nội dung được thiết kế tối ưu cho trải nghiệm người dùng và vận hành thực tế."`
   * *Deliverable Points:*
     * Custom booking/reservation calendar systems.
     * Tailwind CSS styling and responsive layouts.
     * Cloudinary-powered image storage and optimization.
2. **Full-Stack Dashboards (Quản trị Vận hành + CRUD):**
   * *Description (EN):* `"Operations panels, role-based workflows, database CRUD tools, and admin interfaces designed for secure internal data management."`
   * *Description (VI):* `"Bảng quản lý quy trình, luồng phân quyền người dùng, công cụ CRUD cơ sở dữ liệu và giao diện admin chuyên biệt hỗ trợ quản trị dữ liệu nội bộ an toàn."`
   * *Deliverable Points:*
     * Role-Based Access Control and Better Auth sessions.
     * Structured PostgreSQL tables and Drizzle/EF ORM modeling.
     * Strict input validation and server-side workflow rules.
3. **Client Portals & Integrations (Xác thực + Trải nghiệm Song ngữ):**
   * *Description (EN):* `"Bilingual client dashboards, shipment tracking modules, instant quote estimators, and external REST API integrations."`
   * *Description (VI):* `"Dashboard khách hàng bảo mật, module tra cứu trạng thái lô hàng, công cụ ước tính giá tức thời và tích hợp các REST API bên ngoài."`
   * *Deliverable Points:*
     * Bilingual (English/Vietnamese) localizations.
     * JWT storage, token checks, and fetch API connectors.
     * Vercel rewrite routing and clean multilingual subpaths.
4. **Maintenance & Product Polish (Sửa lỗi + Tối ưu hóa Code):**
   * *Description (EN):* `"Performance optimization, database tuning, SEO improvements, bugs resolution, and preparing legacy sites for deployment."`
   * *Description (VI):* `"Tối ưu hóa hiệu năng, tinh chỉnh truy vấn cơ sở dữ liệu, nâng cấp SEO, giải quyết các lỗi tồn đọng và chuẩn bị môi trường deploy."`
   * *Deliverable Points:*
     * Optimizing layouts for Google Lighthouse/Core Web Vitals.
     * Securing database endpoints and cleaning deprecated logic.
     * Configuring production deployment pipelines on Vercel/Railway.

### 12.2 Career Journey & Milestones
The timeline (`components/sections/journey-section.tsx`) frames Billy Tran's technical trajectory across 4 distinct phases (`data/portfolio.ts:L734-L759` & `L1399-L1424`):
* **Phase 01: Business Website & Backend Foundations (ASP.NET Core & Database):**
  * *EN:* `"Focused on C#, ASP.NET Core, PostgreSQL, and Entity Framework Core, building reservation engines, Cloudinary media flows, and transactional email alert notifications."`
  * *VI:* `"Tập trung phát triển C#, ASP.NET Core, PostgreSQL và Entity Framework Core, xây dựng các công cụ đặt lịch, quản lý hình ảnh Cloudinary và dịch vụ gửi email thông báo."`
* **Phase 02: Modern Full-Stack Operations Systems (Next.js & Strict Security):**
  * *EN:* `"Engineering full-stack web applications with Next.js, TypeScript, PostgreSQL, Drizzle ORM, and Better Auth, establishing role-based permissions and strict schema validations."`
  * *VI:* `"Thiết kế các ứng dụng web full-stack với Next.js, TypeScript, PostgreSQL, Drizzle ORM và Better Auth, thiết lập phân quyền người dùng và kiểm soát schema nghiêm ngặt."`
* **Phase 03: Client Portals & Bilingual Product Experience (i18n & API Integration):**
  * *EN:* `"Developing lightweight client-facing sites, configuring bilingual JSON locale translations, REST API integrations, JWT session states, and clean routing architectures."`
  * *VI:* `"Phát triển các cổng thông tin gọn nhẹ phía client, cấu hình dịch song ngữ qua tệp JSON, kết nối REST API, quản lý phiên đăng nhập JWT và cấu hình định tuyến Vercel."`
* **Phase 04: Current Direction (Business Web Systems):**
  * *EN:* `"Delivering business-ready web systems, admin dashboards, and custom client portals as a remote developer and project-based partner."`
  * *VI:* `"Cung cấp các hệ thống web doanh nghiệp, dashboard quản trị và cổng khách hàng tùy biến với tư cách là lập trình viên remote và đối tác phát triển dự án tin cậy."`

### 12.3 Client Testimonials & Recommendations
* **Status:** **ABSENT**. The repository contains zero client testimonials, quotes, or employer endorsements.

### 12.4 Commercial Intake Parameters (Contact Form)
The interactive contact form captures commercial intent through predefined selection categories (`data/portfolio.ts:L847-L865` & `L1512-L1530`):
* **Inquiry Types:**
  * Remote role / Công việc remote
  * Freelance project / Dự án freelance
  * Business website / Website doanh nghiệp
  * Dashboard / internal system / Dashboard / hệ thống nội bộ
  * Client portal / Cổng khách hàng
  * Maintenance / bug fixing / Bảo trì / sửa lỗi
  * Other / Khác
* **Budget Ranges:**
  * Not sure yet / Chưa chắc
  * Under $500 / Dưới $500
  * $500 - $1,500 / $500 - $1,500
  * $1,500 - $3,000 / $1,500 - $3,000
  * $3,000+ / Trên $3,000
  * Prefer to discuss / Trao đổi thêm

---

## 13. CONTENT QUALITY & CONSISTENCY FINDINGS

### 13.1 Content Duplication
* **Collaboration Note:** The string `"I am open to remote full-stack roles, freelance builds, and project-based collaboration. Send me a short brief, existing repo, or product idea — I can help turn it into a clean, maintainable web system."` is duplicated identically as both `portfolioData.contact.description` and `portfolioData.contact.note` in both English and Vietnamese (`data/portfolio.ts:L810, L831` and `L1475, L1496`).
* **Role Line Listings:** The professional roles `"Fullstack Web Developer"`, `"Next.js Developer"`, and `"Business Web Systems Builder"` appear repeatedly across hero tags, about badges, about role arrays, and footer lines.

### 13.2 Contradictions and Divergent Positioning
* **Mobile Focus Divergence:**
  * The header tagline proclaims: `"Fullstack Systems + Mobile Delivery"` (`data/portfolio.ts:L233`).
  * The floating cards in `hero-orbit.tsx:L44` declare: `"Mobile Delivery: Product continuity carried cleanly into the app surface."`
  * However, the three active portfolio projects are entirely **web applications** (Next.js App Router, ASP.NET Core MVC, and HTML/JS Web Portal). There are no active mobile app case studies in the portfolio; the mobile project ("Northstar Mobile", React Native/Expo) was archived in R0. This creates an unfulfilled expectation regarding mobile delivery.
* **Tagline Collision at Narrow Desktop Resolutions:**
  * In `components/sections/site-header.tsx:L50`, the header tagline is explicitly hidden on desktop widths between 1024px and 1279px (`lg:hidden xl:block`) to prevent the header layout from wrapping or forcing the "Let's Talk" CTA off-screen.

### 13.3 Missing Content & Incomplete Records
* **No Project Screenshots:** As noted, all `images` arrays are empty `[]`. Case study pages hide the `#project-gallery` section completely.
* **Demo and Repository Links Redirected to `#contact`:** None of the three case studies provide external links to live production deployments or open-source repositories.
* **Absence of Quantitative Performance Metrics:** The case studies describe qualitative architectural and operational improvements (e.g. "minimizes data-entry slip-ups", "creates structured freight operations"), but cite no hard empirical metrics (e.g. "% reduction in processing time", "monthly active users", or "transaction volume processed").

---

## 14. CONTENT MIGRATION READINESS MATRIX

| Content Entity | Legacy Source Location | Completeness | Migration Readiness Status | Suitability for New Portfolio | Human Verification Needed? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Personal Identity** | `data/portfolio.ts:L225-L260` | Complete | **READY** | Highly suitable for re-architecting clean personal profile | No |
| **Biography & Pillars** | `data/portfolio.ts:L283-L308` | Complete | **READY** | High commercial value; clearly articulates engineering ethos | No |
| **Categorized Stack** | `data/portfolio.ts:L316-L383` | Complete | **READY** | 36 structured skills ready to populate relational schema | No |
| **Project 1 Content** | `data/portfolio.ts:L391-L499` | 100% Textual | **READY (TEXT ONLY)** | Outstanding full-stack case study; needs real screenshots | **YES** (Client brand clearance & live demo URL) |
| **Project 2 Content** | `data/portfolio.ts:L501-L612` | 100% Textual | **READY (TEXT ONLY)** | Strong enterprise backend case study; needs screenshots | **YES** (Client brand clearance & live demo URL) |
| **Project 3 Content** | `data/portfolio.ts:L614-L726` | 100% Textual | **READY (TEXT ONLY)** | Practical client-side i18n & API case study; needs screenshots| **YES** (Client brand clearance & live demo URL) |
| **Project Imagery** | `data/portfolio.ts:L67`, `public/`| 0% | **MISSING** | Unusable as-is; new screenshots must be captured from source repos | **YES** (High priority asset capture) |
| **Career Journey** | `data/portfolio.ts:L734-L759` | Complete | **READY** | Clean 4-phase chronological progression ready to reuse | No |
| **Commercial Services**| `data/portfolio.ts:L766-L805` | Complete | **READY** | Clear 4-service breakdown with 12 concrete points | No |
| **Contact Channels** | `data/portfolio.ts:L814-L829` | Complete | **READY** | Validated email, GitHub, and LinkedIn links | No |
| **Contact Form Logic** | `data/portfolio.ts:L833-L882` | Complete | **READY** | Complete localized inquiry types, budget tiers, and validation copy | No |
| **Vietnamese Parity** | `data/portfolio.ts:L889-L1553`| Complete | **READY** | Fully authored Vietnamese language tree ready for i18n migration | No |
| **Resume / CV Document**| *None* | 0% | **MISSING** | Missing entirely; needs to be compiled and uploaded | **YES** |
| **Client Testimonials**| *None* | 0% | **MISSING** | Missing entirely; requires sourcing recommendations | **YES** |

---

## 15. CANONICAL CONTENT APPENDIX

> **NOTICE:** This appendix preserves the complete, literal, unabridged original textual content of the portfolio in both English and Vietnamese. No descriptions have been summarized, truncated, or replaced with ellipses.

### 15.1 Personal Identity & Hero (Verbatim)

#### English (`en`)
* **Name:** Billy Tran
* **Brand Name:** Billy Tran
* **Tagline:** Fullstack Systems + Mobile Delivery
* **Header Availability:** Open to select product collaborations
* **Header CTA:** Let's Talk
* **Hero Eyebrow:** Independent Engineer / Billy Tran
* **Hero Headline Lead:** Full-stack developer building business-ready
* **Hero Headline Accent:** web systems, dashboards, and client portals.
* **Hero Description:** I build practical web products with clean interfaces, secure data flows, and maintainable backend logic — from logistics operations dashboards to restaurant booking platforms and bilingual customer portals.
* **Hero Availability:** Open to remote web development roles, freelance projects, and business platform builds.
* **Primary CTA:** View Real Projects
* **Secondary CTA:** Start a Conversation
* **Feature Strips:**
  1. Next.js & ASP.NET Core MVC systems
  2. Database designs & secure data flows
  3. Bilingual UX & admin dashboard builds
* **Hero Metrics:**
  * Craft: Practical interfaces backed by clear business logic
  * Range: Next.js, ASP.NET Core, PostgreSQL, and API delivery
  * Mode: Production-minded builder focused on operational value
* **Orbit Eyebrow:** Signature Focus
* **Orbit Title:** Calm systems. Sharp execution. Product continuity.
* **Orbit Description:** Billy works at the point where interface precision, backend rigor, and mobile delivery need to feel like one coherent product system.
* **Hero Orbit Tags:** Admin dashboards, Booking systems, Client portals, Bilingual UX
* **Hardcoded Hero Orbit Floating Badges (`components/ui/hero-orbit.tsx:L24-L49`):**
  * Architecture: Systems that stay readable as product scope expands.
  * Interface Craft: Strong visual restraint with clearer interaction rhythm.
  * Mobile Delivery: Product continuity carried cleanly into the app surface.

#### Vietnamese (`vi`)
* **Tên:** Billy Tran
* **Tên thương hiệu:** Billy Tran
* **Khẩu hiệu:** Hệ thống Fullstack + Phát triển ứng dụng Di động
* **Trạng thái trên thanh điều hướng:** Sẵn sàng cho các cơ hội hợp tác sản phẩm
* **Nút liên hệ trên thanh điều hướng:** Liên hệ
* **Tiêu đề phụ Hero:** Lập trình viên Độc lập / Billy Tran
* **Phần mở đầu tiêu đề chính:** Lập trình viên full-stack xây dựng hệ thống web,
* **Phần nhấn mạnh tiêu đề chính:** dashboard vận hành và cổng khách hàng doanh nghiệp.
* **Mô tả Hero:** Tôi thiết kế các sản phẩm web thực tế với giao diện gọn gàng, luồng dữ liệu an toàn và logic backend dễ bảo trì — từ dashboard quản lý logistics đến hệ thống đặt bàn nhà hàng và cổng thông tin khách hàng song ngữ.
* **Trạng thái Hero:** Sẵn sàng nhận các vị trí full-stack remote, dự án freelance và phát triển hệ thống doanh nghiệp.
* **Nút hành động chính:** Xem Dự án Thực tế
* **Nút hành động phụ:** Bắt đầu cuộc trao đổi
* **Dải tính năng nổi bật:**
  1. Hệ thống Next.js & ASP.NET Core MVC
  2. Thiết kế cơ sở dữ liệu & luồng dữ liệu bảo mật
  3. Trải nghiệm người dùng song ngữ & dashboard quản trị
* **Chỉ số năng lực Hero:**
  * Kỹ nghệ: Giao diện thực tế được củng cố bởi logic kinh doanh rõ ràng
  * Năng lực: Phát triển Next.js, ASP.NET Core, PostgreSQL và API
  * Phương châm: Tập trung tạo ra giá trị vận hành thực tế cho sản phẩm
* **Tiêu đề phụ Orbit:** Trọng tâm Kỹ nghệ
* **Tiêu đề Orbit:** Hệ thống tối giản. Thực thi sắc sảo. Sản phẩm đồng nhất.
* **Mô tả Orbit:** Tôi làm việc tại điểm giao thoa nơi sự sắc sảo của giao diện, sự chặt chẽ của hệ thống và tính đồng nhất trên di động hòa làm một sản phẩm hoàn chỉnh.
* **Thẻ Orbit:** Dashboard quản trị, Hệ thống đặt bàn, Cổng khách hàng, Trải nghiệm song ngữ

---

### 15.2 About Me & Pillars (Verbatim)

#### English (`en`)
* **Eyebrow:** About
* **Title:** I am a full-stack web developer focused on building practical systems for real business workflows.
* **Description:** My recent work spans logistics operations dashboards, restaurant brand platforms, reservation systems, bilingual customer portals, and admin tools. I enjoy turning messy manual processes into clean interfaces, structured data models, and reliable workflows that teams can actually use.
* **Paragraph 1:** I write clean TypeScript and C# backend logic, model relational databases with PostgreSQL, and connect services like Cloudinary, Resend, and external REST APIs to build complete web products.
* **Paragraph 2:** Whether designing role-based admin panels or optimizing user-facing booking forms, I focus on what makes the system secure, performant, and maintainable over the long term.
* **Roles:** Fullstack Web Developer, Next.js Developer, Business Web Systems Builder
* **Pillars:**
  1. Fullstack Development: Implementing complete web flows across responsive frontends, backend APIs, and structured database models.
  2. Business Workflows: Designing systems modeled around real-world business requirements, roles, and permissions.
  3. System Integration: Connecting messaging layers, cloud media storage, and third-party APIs into clean service architectures.
  4. Performance & SEO: Tuning databases, optimizing static/dynamic asset loading, and setting proper meta configurations.

#### Vietnamese (`vi`)
* **Tiêu đề phụ:** Giới thiệu
* **Tiêu đề:** Tôi là lập trình viên full-stack tập trung xây dựng các hệ thống thực tế cho quy trình vận hành doanh nghiệp.
* **Mô tả:** Các dự án gần đây của tôi bao gồm dashboard quản lý logistics, nền tảng thương hiệu nhà hàng, hệ thống đặt bàn ăn, cổng thông tin khách hàng song ngữ và các công cụ quản trị nội bộ. Tôi yêu thích việc số hóa các quy trình thủ công phức tạp thành giao diện trực quan, mô hình dữ liệu chặt chẽ và luồng vận hành tin cậy.
* **Đoạn văn 1:** Tôi viết logic backend an toàn bằng TypeScript và C#, thiết kế cơ sở dữ liệu quan hệ với PostgreSQL, và tích hợp các dịch vụ như Cloudinary, Resend và các REST API bên ngoài để hoàn thiện sản phẩm web.
* **Đoạn văn 2:** Dù là thiết kế bảng quản trị phân quyền hay tối ưu hóa biểu mẫu đặt bàn cho người dùng, tôi luôn chú trọng tính bảo mật, hiệu năng và khả năng bảo trì lâu dài của hệ thống.
* **Vai trò:** Lập trình viên Fullstack, Lập trình viên Next.js, Xây dựng Hệ thống Web Doanh nghiệp
* **Trụ cột cốt lõi:**
  1. Phát triển Fullstack: Triển khai toàn bộ quy trình web từ giao diện responsive, API backend đến mô hình cơ sở dữ liệu quan hệ.
  2. Quy trình Doanh nghiệp: Thiết kế hệ thống xoay quanh yêu cầu thực tế, phân vai trò và kiểm soát quyền truy cập chặt chẽ.
  3. Tích hợp Hệ thống: Kết nối luồng gửi tin nhắn, lưu trữ phương tiện đám mây và các API bên thứ ba vào kiến trúc dịch vụ sạch.
  4. Hiệu năng & SEO: Tối ưu hóa cơ sở dữ liệu, đẩy nhanh tốc độ tải tài nguyên tĩnh/động và cấu hình meta chuẩn SEO.

---

### 15.3 Tech Stack Declarations (Verbatim)

#### English (`en`)
* **Eyebrow:** Tech Stack
* **Title:** A modern toolkit across frontend, backend, database, and integrations.
* **Description:** Organized for clarity and maintainability, making it easy to see which tools back my web systems without unnecessary framework overhead.
* **Focused Tools Label:** focused tools
* **Frontend:** Next.js, React, TypeScript, Tailwind CSS, Razor Views, Vanilla JavaScript, Responsive UI.
* **Backend:** Node.js, ASP.NET Core, C#, REST APIs, Auth Flows, Business Logic, Server Actions.
* **Database & ORM:** PostgreSQL, Drizzle ORM, Entity Framework Core, SQL Modeling, Relational Schemas.
* **Auth & Security:** Better Auth, JWT, RBAC, Session Management, Role-Based Workflows.
* **Integrations:** Cloudinary, Resend API, Google Drive API, Vercel, Railway, REST Integrations.
* **Product Delivery:** Admin Dashboards, Booking Systems, Logistics Workflows, Client Portals, Bilingual UX, SEO-aware Pages.

#### Vietnamese (`vi`)
* **Tiêu đề phụ:** Công nghệ
* **Tiêu đề:** Bộ công cụ hiện đại từ frontend, backend, cơ sở dữ liệu đến các dịch vụ tích hợp.
* **Mô tả:** Được sắp xếp rõ ràng và khoa học, giúp dễ dàng nắm bắt các công nghệ cốt lõi cấu thành hệ thống mà không có chi phí dư thừa.
* **Nhãn công cụ:** công cụ cốt lõi
* **Frontend:** Next.js, React, TypeScript, Tailwind CSS, Razor Views, Vanilla JavaScript, Responsive UI.
* **Backend:** Node.js, ASP.NET Core, C#, REST APIs, Auth Flows, Business Logic, Server Actions.
* **Database & ORM:** PostgreSQL, Drizzle ORM, Entity Framework Core, SQL Modeling, Relational Schemas.
* **Auth & Security:** Better Auth, JWT, RBAC, Session Management, Role-Based Workflows.
* **Integrations:** Cloudinary, Resend API, Google Drive API, Vercel, Railway, REST Integrations.
* **Product Delivery:** Admin Dashboards, Booking Systems, Logistics Workflows, Client Portals, Bilingual UX, SEO-aware Pages.

---

### 15.4 Featured Projects & Case Studies (Verbatim)

#### Project 1: UniWave Go Freight (`uniwave-go-freight`)
* **Title:** UniWave Go Freight
* **Category:**
  * EN: Fullstack Logistics Operations
  * VI: Hệ thống vận hành logistics full-stack
* **Description:**
  * EN: A full-stack logistics operations dashboard for managing freight jobsheets, role-based sales/accounting workflows, and structured tax calculation rules.
  * VI: Dashboard quản lý logistics full-stack hỗ trợ xử lý jobsheet vận chuyển, quy trình phân quyền giữa bộ phận bán hàng/kế toán, và quy tắc tính thuế tự động.
* **Impact Label:**
  * EN: Core Operations
  * VI: Vận hành Cốt lõi
* **Impact Text:**
  * EN: Built as a production-oriented internal operations platform, it brings logistics workflows into a secure Next.js dashboard separating sales and accounting data.
  * VI: Được xây dựng như một nền tảng nội bộ thực tế, dự án đưa toàn bộ quy trình logistics vào một dashboard Next.js an toàn, phân tách rõ ràng dữ liệu kinh doanh và kế toán.
* **Stack:** Next.js, React, TypeScript, PostgreSQL, Drizzle ORM, Better Auth, Tailwind CSS, Zod.
* **Features:**
  * EN:
    1. Role-based dashboards for Sales, Accounting, and Admin
    2. Structured shipping note and jobsheet workflows
    3. Separated selling charges, buying charges, and tax-sensitive records
    4. PostgreSQL-backed operational data with type-safe schema handling
  * VI:
    1. Dashboard theo vai trò cho Sales, Accounting và Admin
    2. Quy trình shipping note và jobsheet có cấu trúc rõ ràng
    3. Tách selling charges, buying charges và dữ liệu nhạy cảm về thuế
    4. Dữ liệu vận hành lưu trên PostgreSQL với schema type-safe
* **Overview:**
  * EN:
    1. UniWave Go Freight is positioned as an internal logistics operations system for handling freight jobsheets, charge structures, and role-based operational workflows in one place.
    2. The project emphasizes secure full-stack delivery with Next.js App Router, TypeScript, PostgreSQL, Drizzle ORM, and Better Auth, making it the strongest technical case study in the portfolio.
    3. Rather than treating the workflow as a set of disconnected forms, the system organizes operational records, permissions, and financial visibility around real day-to-day roles.
  * VI:
    1. UniWave Go Freight được định vị là một hệ thống vận hành logistics nội bộ, nơi jobsheet, charge structure và workflow theo vai trò được gom về một nơi thay vì xử lý rời rạc.
    2. Đây là case study full-stack mạnh nhất trong portfolio, tập trung vào Next.js App Router, TypeScript, PostgreSQL, Drizzle ORM và Better Auth.
    3. Điểm quan trọng của dự án là đưa dữ liệu vận hành, quyền truy cập và logic tài chính về một cấu trúc rõ ràng theo đúng vai trò sử dụng hằng ngày.
* **Problem:**
  * EN:
    1. Freight operations often depend on scattered spreadsheets, copied files, and manual handoffs between teams.
    2. Sales and accounting teams need different visibility into pricing, costs, and margin-sensitive data.
    3. Jobsheets, shipping notes, selling charges, buying charges, VAT logic, and export-ready records need structured handling instead of informal tracking.
  * VI:
    1. Nhiều quy trình freight vẫn dựa vào spreadsheet rời rạc, file copy thủ công và các bước handoff thiếu kiểm soát.
    2. Bộ phận sales và accounting cần mức độ hiển thị dữ liệu khác nhau, đặc biệt với các thông tin nhạy cảm về giá vốn và margin.
    3. Jobsheet, shipping note, selling charge, buying charge, VAT và dữ liệu phục vụ export cần được xử lý có cấu trúc thay vì theo dõi thủ công.
* **Solution:**
  * EN:
    1. The system was built as a secure internal dashboard with role-based access for Sales, Accounting, and Admin flows.
    2. Operational data was modeled in PostgreSQL with Drizzle ORM so freight records, charges, and related workflows could stay consistent and type-safe across the application.
    3. Better Auth and session-aware routing were used to support role-aware permissions, while shipping note, charge, and VAT logic were mapped into maintainable web workflows.
  * VI:
    1. Hệ thống được xây như một dashboard nội bộ bảo mật, với phân quyền cho Sales, Accounting và Admin.
    2. Dữ liệu vận hành được mô hình hóa trên PostgreSQL bằng Drizzle ORM để freight records, charges và các workflow liên quan giữ được tính nhất quán và type-safe.
    3. Better Auth cùng session-aware routing được dùng để hỗ trợ phân quyền theo vai trò, đồng thời workflow cho shipping note, charge và VAT được chuyển thành các luồng web dễ bảo trì.
* **Role:**
  * EN:
    1. Designed and implemented the full-stack application structure across the frontend, backend, and data layer.
    2. Built the relational database schema and type-safe data flows used by the operational workflows.
    3. Implemented role-aware views and permission-sensitive workflow behavior.
    4. Helped translate manual freight operations into a maintainable internal web system.
  * VI:
    1. Thiết kế và triển khai cấu trúc full-stack cho frontend, backend và data layer.
    2. Xây dựng relational schema và các luồng dữ liệu type-safe cho workflow vận hành.
    3. Triển khai giao diện và hành vi hệ thống theo từng vai trò sử dụng.
    4. Hỗ trợ chuyển các thao tác freight thủ công thành một hệ thống nội bộ dễ bảo trì hơn.
* **Technical Highlights:**
  * EN:
    1. Role-based access with Better Auth: Sales, Accounting, and Admin flows were separated so each role could work with the right level of visibility and control.
    2. Relational schema with PostgreSQL and Drizzle ORM: Core freight records, charges, and related entities were modeled in a structured schema to reduce ambiguity and keep updates predictable.
    3. Shipping note and charge workflow handling: Shipping notes, selling charges, and buying charges were organized into operational CRUD flows rather than loose spreadsheet-style data entry.
    4. VAT and tax-rule logic: Tax-sensitive operational records were handled with explicit workflow rules so accounting-related calculations were clearer and easier to maintain.
    5. Export-ready operational records: The system was shaped around records that could support reporting and downstream export needs without rebuilding the data model later.
  * VI:
    1. Phân quyền với Better Auth: Luồng Sales, Accounting và Admin được tách rõ để mỗi vai trò làm việc với đúng mức dữ liệu và quyền hạn cần thiết.
    2. Relational schema với PostgreSQL và Drizzle ORM: Freight records, charges và các entity liên quan được mô hình hóa chặt chẽ để giảm mơ hồ và giúp cập nhật dữ liệu ổn định hơn.
    3. Workflow shipping note và charge: Shipping note, selling charge và buying charge được đưa vào các luồng CRUD vận hành rõ ràng thay vì nhập liệu kiểu spreadsheet.
    4. Logic VAT và tax-rule: Các bản ghi nhạy cảm về thuế được xử lý bằng rule rõ ràng để việc theo dõi phía accounting dễ hiểu và dễ bảo trì hơn.
    5. Bản ghi sẵn sàng cho export: Cấu trúc dữ liệu được thiết kế theo hướng phục vụ reporting và export về sau mà không phải đập lại mô hình từ đầu.
* **Business Value:**
  * EN:
    1. Creates more structured freight operations with less reliance on spreadsheet-only coordination.
    2. Improves privacy for margin-sensitive accounting data by separating visibility across roles.
    3. Clarifies operational ownership between sales, accounting, and admin users.
    4. Provides a more maintainable foundation for future logistics workflow expansion.
  * VI:
    1. Giúp quy trình freight có cấu trúc hơn và bớt phụ thuộc vào spreadsheet.
    2. Tăng mức riêng tư cho dữ liệu nhạy cảm về kế toán và margin.
    3. Làm rõ trách nhiệm vận hành giữa sales, accounting và admin.
    4. Tạo nền tảng dễ mở rộng hơn cho các workflow logistics về sau.

---

#### Project 2: Truyền Thuyết Champong Brand Portal (`truyen-thuyet-champong`)
* **Title:** Truyền Thuyết Champong Brand Portal
* **Category:**
  * EN: Restaurant Web Platform
  * VI: Nền tảng web cho nhà hàng
* **Description:**
  * EN: A restaurant brand platform combining a public marketing website, digital menu experience, reservation flow, and back-office management tools.
  * VI: Nền tảng thương hiệu nhà hàng kết hợp trang giới thiệu công cộng, trải nghiệm thực đơn số tương tác, luồng đặt bàn tự động và các công cụ quản trị nội bộ.
* **Impact Label:**
  * EN: Business Digital Channel
  * VI: Kênh Số Doanh nghiệp
* **Impact Text:**
  * EN: Delivers a full web presence for a restaurant brand, combining table booking logic, email notifications, Cloudinary-powered media handling, and branch locators.
  * VI: Cung cấp sự hiện diện số toàn diện cho chuỗi nhà hàng ẩm thực Hàn Quốc, tích hợp logic đặt bàn, thông báo email, xử lý hình ảnh Cloudinary và tìm kiếm chi nhánh.
* **Stack:** ASP.NET Core, C#, PostgreSQL, Entity Framework Core, Tailwind CSS, Cloudinary, Resend, Razor Views.
* **Features:**
  * EN:
    1. Public restaurant brand pages with branch and menu discovery
    2. Reservation logic with availability and blockout handling
    3. Admin workflows for content, branches, menus, and bookings
    4. Cloudinary-backed media handling and booking email notifications
  * VI:
    1. Trang thương hiệu công khai với thông tin chi nhánh và menu
    2. Logic đặt bàn có availability và blockout rõ ràng
    3. Workflow admin cho nội dung, chi nhánh, menu và booking
    4. Xử lý media qua Cloudinary và email booking tự động
* **Overview:**
  * EN:
    1. Truyền Thuyết Champong Brand Portal is positioned as a restaurant business platform rather than a simple brochure website.
    2. The project connects public brand presentation, menu exploration, and reservation flows with internal admin workflows used by restaurant staff.
    3. It demonstrates practical backend and business workflow work with ASP.NET Core MVC, PostgreSQL, Entity Framework Core, Cloudinary, and Resend.
  * VI:
    1. Truyền Thuyết Champong Brand Portal được định vị như một nền tảng kinh doanh cho nhà hàng, chứ không chỉ là website giới thiệu đơn thuần.
    2. Dự án kết nối phần trình bày thương hiệu công khai, trải nghiệm xem menu, luồng đặt bàn và các workflow quản trị nội bộ cho staff.
    3. Đây là ví dụ rõ về backend và business workflow với ASP.NET Core MVC, PostgreSQL, Entity Framework Core, Cloudinary và Resend.
* **Problem:**
  * EN:
    1. A restaurant brand needs more than static pages to support real customer and staff workflows.
    2. Customers need access to menu, branch, and booking information in a usable digital format.
    3. Staff need internal tools to manage reservations, content, branches, and menus without treating updates as code changes.
  * VI:
    1. Một thương hiệu nhà hàng cần nhiều hơn các trang tĩnh nếu muốn hỗ trợ đồng thời khách hàng và vận hành nội bộ.
    2. Khách cần xem menu, chi nhánh và thông tin đặt bàn theo cách dễ sử dụng hơn.
    3. Staff cần công cụ để quản lý booking, nội dung, chi nhánh và menu mà không phải đụng vào code mỗi lần cập nhật.
* **Solution:**
  * EN:
    1. The platform combines public-facing pages with admin workflows so the website can support both brand communication and day-to-day restaurant operations.
    2. Reservation logic was built around branch availability and holiday or blockout rules, helping bookings reflect more realistic operating conditions.
    3. Cloudinary was integrated for media handling, while Resend was used for booking-related email communication and an interactive menu flipbook supported richer menu browsing.
  * VI:
    1. Nền tảng kết hợp phần public-facing với các workflow admin để website vừa làm tốt vai trò thương hiệu, vừa hỗ trợ vận hành hằng ngày.
    2. Logic reservation được xây theo availability của từng chi nhánh, đồng thời tính tới holiday và blockout rule.
    3. Cloudinary được dùng cho media handling, Resend hỗ trợ thông báo booking và trải nghiệm menu flipbook giúp phần menu sống động hơn.
* **Role:**
  * EN:
    1. Built backend services and MVC workflows across the public site and admin areas.
    2. Structured Entity Framework Core models and PostgreSQL-backed data flows.
    3. Implemented admin workflows for bookings, branches, menus, and content management.
    4. Helped connect customer-facing restaurant UX with internal operational needs.
  * VI:
    1. Xây dựng backend services và MVC workflows cho cả phần public site lẫn admin.
    2. Thiết kế Entity Framework Core models và data flow trên PostgreSQL.
    3. Triển khai workflow admin cho booking, chi nhánh, menu và quản lý nội dung.
    4. Hỗ trợ kết nối UX phía khách hàng với các nhu cầu vận hành thực tế của nhà hàng.
* **Technical Highlights:**
  * EN:
    1. ASP.NET Core MVC architecture: The application was organized around an MVC structure that supported both public pages and staff-facing management workflows.
    2. Entity Framework Core data model: Reservation, branch, content, and menu data were modeled in a structured relational layer backed by PostgreSQL.
    3. Reservation and branch availability logic: Booking flows accounted for branch-specific availability as well as holiday and blockout conditions.
    4. Resend notification flow: Booking-related communication was supported through email notifications instead of leaving confirmation entirely to manual follow-up.
    5. Cloudinary media pipeline: Media assets could be managed more cleanly without hardcoding images into static templates.
    6. Interactive menu flipbook: The menu experience was designed to feel more presentation-ready than a plain static image list.
  * VI:
    1. Kiến trúc ASP.NET Core MVC: Ứng dụng được tổ chức theo cấu trúc MVC để phục vụ đồng thời phần public pages và các workflow quản trị cho staff.
    2. Data model với Entity Framework Core: Reservation, branch, content và menu được mô hình hóa thành lớp dữ liệu quan hệ rõ ràng trên PostgreSQL.
    3. Logic đặt bàn và availability theo chi nhánh: Booking flow có tính tới availability của từng branch, cùng các điều kiện holiday và blockout.
    4. Thông báo email qua Resend: Các email liên quan tới booking được tự động hóa thay vì phụ thuộc hoàn toàn vào việc follow-up thủ công.
    5. Media pipeline với Cloudinary: Việc quản lý hình ảnh và media sạch hơn thay vì hardcode asset vào template tĩnh.
    6. Interactive menu flipbook: Phần menu được triển khai theo hướng trình bày hấp dẫn hơn so với việc chỉ liệt kê ảnh tĩnh.
* **Business Value:**
  * EN:
    1. Improves the customer booking experience with clearer digital reservation flows.
    2. Makes restaurant content and media easier to manage without repeated code edits.
    3. Strengthens brand presentation across public-facing pages.
    4. Reduces operational friction for staff managing reservations, branches, and menu content.
  * VI:
    1. Cải thiện trải nghiệm đặt bàn cho khách hàng bằng luồng số rõ ràng hơn.
    2. Giúp nội dung và media của nhà hàng được cập nhật dễ hơn mà không cần sửa code liên tục.
    3. Tăng chất lượng trình bày thương hiệu trên môi trường số.
    4. Giảm ma sát vận hành cho staff khi quản lý booking, chi nhánh và menu.

---

#### Project 3: UniWave Customer Portal (`uniwave-customer-portal`)
* **Title:** UniWave Customer Portal
* **Category:**
  * EN: Bilingual Client Portal
  * VI: Cổng khách hàng song ngữ
* **Description:**
  * EN: A bilingual logistics customer portal with shipment tracking, freight quote estimation, and JWT-secured client dashboard flows.
  * VI: Cổng thông tin khách hàng logistics song ngữ tích hợp tính năng tra cứu trạng thái lô hàng, ước tính báo giá và luồng dashboard khách hàng bảo mật bằng JWT.
* **Impact Label:**
  * EN: Self-Service Integration
  * VI: Tích hợp Tự phục vụ
* **Impact Text:**
  * EN: UniWave Customer Portal focuses on lightweight, practical client-side delivery. It combines a custom translation engine, REST API calls, Vercel rewrites, and JWT handling.
  * VI: UniWave Customer Portal tập trung vào việc triển khai phía client gọn nhẹ và hiệu quả. Dự án kết hợp bộ dịch ngôn ngữ tùy biến, kết nối REST API, định tuyến Vercel và quản lý phiên JWT.
* **Stack:** HTML5, CSS3, JavaScript, REST API, JWT, Vercel, i18n, JSON.
* **Features:**
  * EN:
    1. Bilingual Vietnamese and English customer-facing flows
    2. Shipment tracking and freight quote estimation UI
    3. JWT token storage, expiry checks, and authenticated requests
    4. Lightweight portal architecture with Vercel rewrite routing
  * VI:
    1. Luồng sử dụng song ngữ Việt - Anh cho khách hàng
    2. UI tra cứu shipment và ước tính báo giá
    3. Lưu JWT, kiểm tra hết hạn và request có xác thực
    4. Portal gọn nhẹ với định tuyến rewrite trên Vercel
* **Overview:**
  * EN:
    1. UniWave Customer Portal is positioned as a bilingual client-facing logistics portal focused on practical self-service rather than unnecessary framework complexity.
    2. The project combines lightweight frontend delivery, REST API integration, and JWT-based session handling to support authenticated tracking and quote-related flows.
    3. It is also a strong example of practical localization work, showing how bilingual routing and interface copy can stay clear without turning the product into a heavy SPA.
  * VI:
    1. UniWave Customer Portal được định vị là một cổng khách hàng logistics song ngữ, tập trung vào self-service thực tế thay vì đẩy dự án theo hướng SPA nặng nề.
    2. Dự án kết hợp frontend gọn nhẹ, REST API integration và JWT-based session handling để phục vụ các luồng tracking và quote có xác thực.
    3. Đây cũng là ví dụ rõ cho việc làm i18n thực dụng, nơi bilingual routing và interface copy được giữ gọn, rõ và dễ vận hành.
* **Problem:**
  * EN:
    1. Logistics customers need self-service access to shipment tracking and quote estimation instead of depending on repeated manual support.
    2. Both Vietnamese-speaking and English-speaking users need access to the same portal experience.
    3. The solution needed to stay lightweight while still supporting authenticated client-facing flows.
  * VI:
    1. Khách hàng logistics cần tự tra cứu shipment và ước tính báo giá thay vì phải hỏi support lặp đi lặp lại.
    2. Người dùng Việt Nam và quốc tế đều cần truy cập cùng một portal với trải nghiệm rõ ràng.
    3. Giải pháp cần đủ nhẹ nhưng vẫn hỗ trợ các luồng client-facing có xác thực.
* **Solution:**
  * EN:
    1. The portal was built as a bilingual Vietnamese and English experience using a JSON dictionary-based localization approach.
    2. REST API calls were used to support tracking, quote estimation, and client dashboard flows without introducing unnecessary frontend overhead.
    3. JWT token storage, expiry checks, and authenticated request handling were implemented alongside Vercel rewrites for clean multilingual routes.
  * VI:
    1. Portal được xây như một trải nghiệm song ngữ Việt - Anh dựa trên JSON dictionary cho phần localization.
    2. REST API được dùng cho tracking, quote estimation và dashboard flow mà không thêm quá nhiều frontend overhead.
    3. JWT token storage, expiry check và authenticated request handling được triển khai cùng Vercel rewrites để giữ routing đa ngôn ngữ sạch và thực dụng.
* **Role:**
  * EN:
    1. Built client-side localization and UI flows for bilingual usage.
    2. Implemented API client logic and JWT-based session handling.
    3. Configured clean multilingual routing behavior for the portal structure.
    4. Helped shape a practical self-service customer portal around real logistics use cases.
  * VI:
    1. Xây dựng localization và UI flow phía client cho trải nghiệm song ngữ.
    2. Triển khai API client logic và JWT-based session handling.
    3. Cấu hình routing đa ngôn ngữ gọn gàng cho cấu trúc portal.
    4. Hỗ trợ định hình một cổng self-service phù hợp với use case logistics thực tế.
* **Technical Highlights:**
  * EN:
    1. JSON-based i18n: A dictionary-driven localization approach kept English and Vietnamese copy manageable without introducing a heavier localization stack than the project needed.
    2. REST API integration: Tracking, quote, and dashboard-related flows were connected through API requests rather than tightly coupling the frontend to a monolithic backend view layer.
    3. JWT session handling: Token storage, expiry checks, and authenticated request behavior were handled on the client to support protected portal flows.
    4. Vercel rewrite routing: Clean multilingual subpaths were supported through practical deployment-side routing configuration.
    5. Shipment tracking UI: The tracking experience was designed to provide clearer status visibility for customers in a self-service format.
    6. Freight quote estimator: Customers could interact with lightweight quote-related workflows instead of relying entirely on manual back-and-forth communication.
  * VI:
    1. JSON-based i18n: Cách tiếp cận dictionary-based giúp giữ phần dịch Việt - Anh dễ quản lý mà không phải đưa thêm một localization stack nặng hơn mức cần thiết.
    2. REST API integration: Tracking, quote và dashboard flow được kết nối qua API thay vì gắn chặt frontend vào một backend view layer cứng.
    3. JWT session handling: Việc lưu token, kiểm tra hết hạn và authenticated request được xử lý ở client để phục vụ các luồng bảo mật của portal.
    4. Vercel rewrite routing: Subpath đa ngôn ngữ sạch được hỗ trợ bằng cấu hình routing thực dụng ở phía deploy.
    5. Shipment tracking UI: UI tracking được thiết kế để khách hàng nhìn rõ trạng thái lô hàng hơn theo hướng self-service.
    6. Freight quote estimator: Người dùng có thể thao tác với các luồng quote gọn nhẹ thay vì phụ thuộc hoàn toàn vào trao đổi thủ công.
* **Business Value:**
  * EN:
    1. Reduces repetitive support needs by giving customers direct access to shipment information.
    2. Improves customer visibility into logistics workflows through self-service tracking.
    3. Supports bilingual access for Vietnamese and international users.
    4. Delivers useful portal functionality with a lightweight, practical stack.
  * VI:
    1. Giảm nhu cầu support lặp lại nhờ khách hàng có thể tự xem thông tin shipment.
    2. Tăng độ minh bạch cho khách hàng về tiến trình logistics.
    3. Hỗ trợ truy cập song ngữ cho người dùng Việt Nam và quốc tế.
    4. Mang lại chức năng portal hữu ích với một stack gọn và thực dụng.

---

### 15.5 Career Journey & Commercial Services (Verbatim)

#### Career Journey
* **Section Eyebrow:** Journey / Hành trình
* **Section Title:**
  * EN: A trajectory centered on product depth, technical range, and useful delivery.
  * VI: Quá trình tích lũy chuyên môn sâu về sản phẩm, năng lực công nghệ và tư duy bàn giao thực tế.
* **Section Description:**
  * EN: Instead of abstract checklists, this timeline frames my path as a sequence of sharper technical capabilities and stronger product judgment.
  * VI: Thay vì các danh sách lý thuyết, hành trình này ghi lại những cột mốc phát triển năng lực kỹ thuật thực tế và tư duy xây dựng sản phẩm.
* **Phase 01:**
  * Title: Business Website & Backend Foundations / Nền tảng Website Doanh nghiệp & Backend
  * Tag: ASP.NET Core & Database / ASP.NET Core & CSDL
  * Description (EN): Focused on C#, ASP.NET Core, PostgreSQL, and Entity Framework Core, building reservation engines, Cloudinary media flows, and transactional email alert notifications.
  * Description (VI): Tập trung phát triển C#, ASP.NET Core, PostgreSQL và Entity Framework Core, xây dựng các công cụ đặt lịch, quản lý hình ảnh Cloudinary và dịch vụ gửi email thông báo.
* **Phase 02:**
  * Title: Modern Full-Stack Operations Systems / Hệ thống Vận hành Full-Stack Hiện đại
  * Tag: Next.js & Strict Security / Next.js & Bảo mật Chặt chẽ
  * Description (EN): Engineering full-stack web applications with Next.js, TypeScript, PostgreSQL, Drizzle ORM, and Better Auth, establishing role-based permissions and strict schema validations.
  * Description (VI): Thiết kế các ứng dụng web full-stack với Next.js, TypeScript, PostgreSQL, Drizzle ORM và Better Auth, thiết lập phân quyền người dùng và kiểm soát schema nghiêm ngặt.
* **Phase 03:**
  * Title: Client Portals & Bilingual Product Experience / Cổng Khách hàng & Trải nghiệm Sản phẩm Song ngữ
  * Tag: i18n & API Integration / i18n & Tích hợp API
  * Description (EN): Developing lightweight client-facing sites, configuring bilingual JSON locale translations, REST API integrations, JWT session states, and clean routing architectures.
  * Description (VI): Phát triển các cổng thông tin gọn nhẹ phía client, cấu hình dịch song ngữ qua tệp JSON, kết nối REST API, quản lý phiên đăng nhập JWT và cấu hình định tuyến Vercel.
* **Phase 04:**
  * Title: Current Direction / Định hướng Hiện tại
  * Tag: Business Web Systems / Hệ thống Web Doanh nghiệp
  * Description (EN): Delivering business-ready web systems, admin dashboards, and custom client portals as a remote developer and project-based partner.
  * Description (VI): Cung cấp các hệ thống web doanh nghiệp, dashboard quản trị và cổng khách hàng tùy biến với tư cách là lập trình viên remote và đối tác phát triển dự án tin cậy.

#### Commercial Services
* **Section Eyebrow:** What I Build / Dịch vụ cung cấp
* **Section Title:**
  * EN: Delivery across the interface, the database, and the workflows in between.
  * VI: Triển khai trọn vẹn từ giao diện người dùng, cơ sở dữ liệu đến các luồng xử lý trung gian.
* **Section Description:**
  * EN: Positioned for teams and businesses that need practical, clean web platforms. Each service is tuned to solve operational friction without unnecessary complexity.
  * VI: Đồng hành cùng các đội ngũ và doanh nghiệp cần những sản phẩm web thực tế và sạch sẽ. Mỗi dịch vụ đều được tối ưu hóa để giải quyết các nút thắt vận hành mà không gây phức tạp dư thừa.
* **Service 1:**
  * Title: Business Web Applications / Ứng dụng Web Doanh nghiệp
  * Tag: Brand Platforms + Booking / Nền tảng Thương hiệu + Đặt lịch
  * Description (EN): Landing pages, brand websites, booking flows, and content workflows designed for customer conversion and operational utility.
  * Description (VI): Trang giới thiệu, website thương hiệu, luồng đặt bàn/đặt lịch hẹn và quy trình quản lý nội dung được thiết kế tối ưu cho trải nghiệm người dùng và vận hành thực tế.
  * Points (EN):
    1. Custom booking/reservation calendar systems
    2. Tailwind CSS styling and responsive layouts
    3. Cloudinary-powered image storage and optimization
  * Points (VI):
    1. Hệ thống lịch đặt chỗ / đặt bàn tùy chỉnh
    2. Thiết kế giao diện responsive với Tailwind CSS
    3. Lưu trữ và tối ưu hóa hình ảnh qua Cloudinary
* **Service 2:**
  * Title: Full-Stack Dashboards / Dashboard Full-Stack
  * Tag: Operations + CRUD Systems / Quản trị Vận hành + CRUD
  * Description (EN): Operations panels, role-based workflows, database CRUD tools, and admin interfaces designed for secure internal data management.
  * Description (VI): Bảng quản lý quy trình, luồng phân quyền người dùng, công cụ CRUD cơ sở dữ liệu và giao diện admin chuyên biệt hỗ trợ quản trị dữ liệu nội bộ an toàn.
  * Points (EN):
    1. Role-Based Access Control and Better Auth sessions
    2. Structured PostgreSQL tables and Drizzle/EF ORM modeling
    3. Strict input validation and server-side workflow rules
  * Points (VI):
    1. Phân quyền theo vai trò (RBAC) & phiên Better Auth
    2. Thiết kế bảng PostgreSQL & mô hình hóa ORM (Drizzle/EF)
    3. Kiểm soát dữ liệu đầu vào nghiêm ngặt & quy tắc nghiệp vụ backend
* **Service 3:**
  * Title: Client Portals & Integrations / Cổng Khách hàng & Tích hợp
  * Tag: Authenticated + Bilingual UX / Xác thực + Trải nghiệm Song ngữ
  * Description (EN): Bilingual client dashboards, shipment tracking modules, instant quote estimators, and external REST API integrations.
  * Description (VI): Dashboard khách hàng bảo mật, module tra cứu trạng thái lô hàng, công cụ ước tính giá tức thời và tích hợp các REST API bên ngoài.
  * Points (EN):
    1. Bilingual (English/Vietnamese) localizations
    2. JWT storage, token checks, and fetch API connectors
    3. Vercel rewrite routing and clean multilingual subpaths
  * Points (VI):
    1. Hỗ trợ đa ngôn ngữ (Anh/Việt) đồng bộ
    2. Lưu trữ token JWT, kiểm tra thời hạn và kết nối Fetch API
    3. Định tuyến viết lại Vercel (rewrites) & subpaths ngôn ngữ sạch
* **Service 4:**
  * Title: Maintenance & Product Polish / Bảo trì & Tối ưu Sản phẩm
  * Tag: Debugging + Refactoring / Sửa lỗi + Tối ưu hóa Code
  * Description (EN): Performance optimization, database tuning, SEO improvements, bugs resolution, and preparing legacy sites for deployment.
  * Description (VI): Tối ưu hóa hiệu năng, tinh chỉnh truy vấn cơ sở dữ liệu, nâng cấp SEO, giải quyết các lỗi tồn đọng và chuẩn bị môi trường deploy.
  * Points (EN):
    1. Optimizing layouts for Google Lighthouse/Core Web Vitals
    2. Securing database endpoints and cleaning deprecated logic
    3. Configuring production deployment pipelines on Vercel/Railway
  * Points (VI):
    1. Tối ưu hóa bố cục đạt chuẩn Google Lighthouse/Core Web Vitals
    2. Bảo mật các endpoint cơ sở dữ liệu & dọn dẹp logic lỗi thời
    3. Cấu hình pipeline triển khai sản phẩm trên Vercel/Railway

---

### 15.6 Contact Section & Form Copy (Verbatim)

#### English (`en`)
* **Eyebrow:** Contact
* **Title:** Have a web app, dashboard, or business workflow that needs to be built properly?
* **Description:** I am open to remote full-stack roles, freelance builds, and project-based collaboration. Send me a short brief, existing repo, or product idea — I can help turn it into a clean, maintainable web system.
* **Primary CTA:** Email Billy
* **Secondary CTA:** View highlighted work
* **Contact Channels:**
  * Email: tranbao64416@gmail.com (`mailto:tranbao64416@gmail.com`)
  * GitHub: github.com/BillNotAGamer (`https://github.com/BillNotAGamer`)
  * LinkedIn: linkedin.com/in/bảo-trần-2171a5260 (`https://www.linkedin.com/in/bảo-trần-2171a5260`)
* **Note Title:** Collaboration Note
* **Note:** I am open to remote full-stack roles, freelance builds, and project-based collaboration. Send me a short brief, existing repo, or product idea — I can help turn it into a clean, maintainable web system.
* **Form Eyebrow:** Project Brief
* **Form Title:** Send a direct message
* **Form Description:** Share the goal, timeline, or current blocker. I will reply by email when the brief is a fit.
* **Form Required Hint:** * Required fields
* **Form Optional Label:** Optional
* **Form Labels & Placeholders:**
  * Name Label: Name * | Placeholder: Your name
  * Email Label: Email * | Placeholder: you@example.com
  * Company Label: Company / Organization (Optional) | Placeholder: Company name
  * Inquiry Type Label: Inquiry type (Optional) | Placeholder: Select an inquiry type
  * Budget Label: Budget / project size (Optional) | Placeholder: Select a budget range
  * Message Label: Message * | Placeholder: Tell me what you are building, what stage it is in, and where you need help.
* **Inquiry Types:** Remote role, Freelance project, Business website, Dashboard / internal system, Client portal, Maintenance / bug fixing, Other.
* **Budget Options:** Not sure yet, Under $500, $500 - $1,500, $1,500 - $3,000, $3,000+, Prefer to discuss.
* **Button Labels:** Submit: Send message | Submitting: Sending...
* **Status Messages:**
  * Success: Message sent successfully.
  * Error: Unable to send your message right now.
  * Validation: Please check the form and try again.
* **Privacy Note:** Your message is sent directly by email through a secure server-side route. No newsletter signup or third-party email API is used here.
* **Validation Field Errors:**
  * Name Required: Please enter your name.
  * Email Required: Please enter your email address.
  * Email Invalid: Please enter a valid email address.
  * Message Required: Please enter a message.
  * Message Too Short: Please provide at least 20 characters so I have enough context.
  * Field Too Long: Please shorten this field and try again.

#### Vietnamese (`vi`)
* **Tiêu đề phụ:** Liên hệ
* **Tiêu đề:** Bạn có ứng dụng web, dashboard hay quy trình doanh nghiệp cần được xây dựng chuẩn chỉ?
* **Mô tả:** Tôi luôn sẵn sàng cho các vị trí full-stack remote, dự án freelance và hợp tác phát triển sản phẩm. Hãy gửi cho tôi bản mô tả ngắn, mã nguồn hiện tại hoặc ý tưởng sản phẩm — tôi sẽ giúp bạn biến nó thành một hệ thống web sạch sẽ và dễ bảo trì.
* **Nút chính:** Gửi Email cho Billy
* **Nút phụ:** Xem các dự án nổi bật
* **Kênh liên lạc:**
  * Email: tranbao64416@gmail.com (`mailto:tranbao64416@gmail.com`)
  * GitHub: github.com/BillNotAGamer (`https://github.com/BillNotAGamer`)
  * LinkedIn: linkedin.com/in/bảo-trần-2171a5260 (`https://www.linkedin.com/in/bảo-trần-2171a5260`)
* **Ghi chú hợp tác:** Tôi luôn sẵn sàng cho các vị trí full-stack remote, dự án freelance và hợp tác phát triển sản phẩm. Hãy gửi cho tôi bản mô tả ngắn, mã nguồn hiện tại hoặc ý tưởng sản phẩm — tôi sẽ giúp bạn biến nó thành một hệ thống web sạch sẽ và dễ bảo trì.
* **Tiêu đề phụ biểu mẫu:** Trao đổi dự án
* **Tiêu đề biểu mẫu:** Gửi tin nhắn trực tiếp
* **Mô tả biểu mẫu:** Hãy chia sẻ mục tiêu, mốc thời gian hoặc vướng mắc hiện tại. Tôi sẽ phản hồi qua email nếu nội dung phù hợp.
* **Ghi chú bắt buộc:** * Trường bắt buộc
* **Nhãn tùy chọn:** Tùy chọn
* **Nhãn trường & Gợi ý:**
  * Họ và tên: Họ và tên * | Tên của bạn
  * Email: Email * | ban@example.com
  * Công ty: Công ty / Tổ chức (Tùy chọn) | Tên công ty
  * Loại nhu cầu: Loại nhu cầu (Tùy chọn) | Chọn loại nhu cầu
  * Ngân sách: Ngân sách / quy mô dự án (Tùy chọn) | Chọn khoảng ngân sách
  * Nội dung: Nội dung * | Hãy mô tả bạn đang xây gì, đang ở giai đoạn nào và cần tôi hỗ trợ phần nào.
* **Danh sách loại nhu cầu:** Công việc remote, Dự án freelance, Website doanh nghiệp, Dashboard / hệ thống nội bộ, Cổng khách hàng, Bảo trì / sửa lỗi, Khác.
* **Danh sách khoảng ngân sách:** Chưa chắc, Dưới $500, $500 - $1,500, $1,500 - $3,000, Trên $3,000, Trao đổi thêm.
* **Nút gửi:** Gửi tin nhắn | Đang gửi...
* **Thông báo trạng thái:**
  * Thành công: Đã gửi tin nhắn thành công.
  * Thất bại: Hiện chưa thể gửi tin nhắn của bạn.
  * Xác thực: Vui lòng kiểm tra lại biểu mẫu và thử lại.
* **Ghi chú bảo mật:** Tin nhắn của bạn sẽ được gửi trực tiếp qua email bằng route phía server. Không có đăng ký newsletter hay email API bên thứ ba ở phần này.
* **Thông báo lỗi trường:**
  * Thiếu tên: Vui lòng nhập họ và tên.
  * Thiếu email: Vui lòng nhập địa chỉ email.
  * Email không hợp lệ: Vui lòng nhập địa chỉ email hợp lệ.
  * Thiếu nội dung: Vui lòng nhập nội dung.
  * Nội dung quá ngắn: Vui lòng nhập ít nhất 20 ký tự để tôi có đủ ngữ cảnh.
  * Trường quá dài: Vui lòng rút gọn trường này rồi thử lại.

---

## 16. RECOMMENDED CONTENT MODEL FOR A NEW PORTFOLIO

Based strictly on the discovered content, the following clean, framework-agnostic content schema is recommended for the future portfolio website. This structure isolates pure domain content from presentation logic, making it ideal for integration into headless CMSs, JSON/YAML data files, or type-safe database schemas.

```typescript
/** Recommended Framework-Independent Portfolio Content Model */

export type Locale = "en" | "vi";

export type LocalizedString = Record<Locale, string>;
export type LocalizedStringArray = Record<Locale, string[]>;

export interface PortfolioProfile {
  name: string;
  nativeName?: string; // e.g. "Bảo Trần"
  brandName: string;
  titles: LocalizedStringArray; // ["Software Engineer", "Fullstack Web Developer", ...]
  tagline: LocalizedString;
  availability: {
    status: LocalizedString;
    statement: LocalizedString;
    remoteOnly: boolean;
  };
  narrative: {
    intro: LocalizedString;
    bioParagraphs: LocalizedStringArray;
    philosophyTitle: LocalizedString;
    philosophyDescription: LocalizedString;
  };
  pillars: Array<{
    id: string;
    title: LocalizedString;
    description: LocalizedString;
  }>;
  contact: {
    email: string;
    githubUrl: string;
    linkedinUrl: string;
  };
}

export interface SkillCategory {
  id: string;
  name: LocalizedString;
  skills: Array<{
    name: string;
    level?: "core" | "competent" | "familiar";
    highlighted: boolean;
  }>;
}

export interface ProjectDetailHighlight {
  title: LocalizedString;
  description: LocalizedString;
}

export interface ProjectMediaAsset {
  src: string;
  alt: LocalizedString;
  width: number;
  height: number;
  type: "screenshot" | "diagram" | "video";
  caption?: LocalizedString;
}

export interface PortfolioProject {
  slug: string;
  title: string;
  category: LocalizedString;
  shortDescription: LocalizedString;
  impactBadge: LocalizedString;
  impactStatement: LocalizedString;
  techStack: string[];
  features: LocalizedStringArray;
  links: {
    liveDemoUrl?: string; // MISSING in legacy: currently '#contact'
    repositoryUrl?: string; // MISSING in legacy: currently '#contact'
    caseStudySlug: string;
  };
  caseStudy: {
    overview: LocalizedStringArray;
    problem: LocalizedStringArray;
    solution: LocalizedStringArray;
    role: LocalizedStringArray;
    technicalHighlights: ProjectDetailHighlight[];
    businessValue: LocalizedStringArray;
  };
  media: ProjectMediaAsset[]; // MISSING in legacy: currently empty []
  confidentiality: {
    requiresClientClearance: boolean;
    clientNameDisplayable: boolean;
    anonymizedFallbackName?: string;
  };
}

export interface CareerMilestone {
  phase: string;
  title: LocalizedString;
  tag: LocalizedString;
  description: LocalizedString;
}

export interface CommercialService {
  title: LocalizedString;
  tag: LocalizedString;
  description: LocalizedString;
  deliverables: LocalizedStringArray;
}

export interface IntakeFormSchema {
  inquiryTypes: LocalizedStringArray;
  budgetTiers: LocalizedStringArray;
  labels: Record<string, LocalizedString>;
  validationMessages: Record<string, LocalizedString>;
}
```

### Data Population Status for Recommended Model
* **Fully Populated from Existing Data:** `PortfolioProfile`, `SkillCategory`, `CareerMilestone`, `CommercialService`, `IntakeFormSchema`, and the textual portions of `PortfolioProject.caseStudy`.
* **Missing Fields Requiring Human Authoring:**
  1. `PortfolioProject.media`: Real screenshots, interface recordings, or workflow architectural diagrams.
  2. `PortfolioProject.links.liveDemoUrl` & `repositoryUrl`: Verified external URLs for live platforms or public sanitized repositories.
  3. `PortfolioProject.confidentiality`: Written authorization to display "UniWave", "Truyền Thuyết Champong", and "KIG Holding VN".
  4. `Testimonials`: Client and colleague quotes.
  5. `Resume`: Standardized downloadable curriculum vitae.

---

## 17. EXTRACTION LIMITATIONS & UNRESOLVED QUESTIONS

### 17.1 Files That Could Not Be Directly Verified in Production
* **Live Server Response of `POST /api/contact`:** While the serverless handler code (`app/api/contact/route.ts`) was thoroughly audited, live outbound SMTP dispatch against Google's SMTP servers was not executed in order to strictly abide by the read-only audit policy and prevent unwanted test email delivery to `tranbao64416@gmail.com`.
* **Production Deployment Environment Variables:** `.env.local` contains active local variables, but production cloud dashboard configurations (e.g. Vercel environment variables) were not inspected.

### 17.2 Ambiguous Professional Claims & Discrepancies
1. **The "Mobile Delivery" Discrepancy:**
   * In both the header tagline (`"Fullstack Systems + Mobile Delivery"`) and the hero orbit badges (`"Mobile Delivery: Product continuity carried cleanly into the app surface"`), Billy claims mobile product delivery capabilities.
   * However, there is not a single active mobile application in the portfolio. The sole mobile project found in historical logs ("Northstar Mobile", React Native/Expo) was archived in R0.
   * *Recommendation:* The new architect should ask the owner whether to add a real mobile case study or refine the positioning to focus solely on full-stack web platforms and dashboards.
2. **Client Anonymity & Brand Ownership:**
   * Both "UniWave" and "Truyền Thuyết Champong" are live commercial brands operating in logistics and restaurant hospitality in Vietnam.
   * *Question for Owner:* Have the client organizations provided written clearance to display their brand names, administrative data workflows, and internal tax rules publicly on Billy Tran's portfolio? If not, generic aliases (e.g. "SaaS Freight Operations Platform", "F&B Brand & Reservation Engine") must be used.

---

## 18. HANDOFF TO NEW PORTFOLIO ARCHITECT

```
================================================================================
          HANDOFF INTELLIGENCE BRIEF: NEW PORTFOLIO ARCHITECT
================================================================================
```

### 1. Professional Identity Communicated
The legacy repository presents **Billy Tran** (Bảo Trần) as an independent, production-minded **Software Engineer and Fullstack Web Developer**. 

His positioning does not lean into trendy AI wrappers or generic agency marketing; rather, it highlights:
* Engineering practical, secure internal operations systems, admin dashboards, and client portals.
* Strict database design (PostgreSQL, Drizzle ORM, Entity Framework Core) and role-based security (Better Auth, RBAC, JWT).
* Bilingual delivery (English and Vietnamese) modeled around real-world business constraints.
* Pragmatic engineering craftsmanship, clean interface design, and backend rigor.

### 2. Available Case Studies
The future portfolio has **three robust, verified real-world projects** ready to be showcased:

1. **UniWave Go Freight (Flagship Operations Case Study):**
   * *Domain:* Freight Logistics Operations Dashboard.
   * *Stack:* Next.js App Router, React 19, TypeScript, PostgreSQL, Drizzle ORM, Better Auth, Tailwind CSS, Zod.
   * *Key Narrative:* Replaces chaotic spreadsheet coordination with an internal web system separating sales and accounting ledgers, automating cargo VAT tax calculation rules, and managing shipping jobsheets.
2. **Truyền Thuyết Champong Brand Portal (Enterprise Backend Case Study):**
   * *Domain:* Korean Restaurant Chain Web Platform & Management System.
   * *Stack:* ASP.NET Core MVC (C#), PostgreSQL, Entity Framework Core, Cloudinary API, Resend API, Tailwind CSS, Razor Views.
   * *Key Narrative:* Combines a public restaurant brand website and digital menu flipbook with a custom table reservation engine (handling branch availability and holiday blockouts) and back-office staff management portal.
3. **UniWave Customer Portal (Bilingual Client Case Study):**
   * *Domain:* Bilingual Self-Service Logistics Portal.
   * *Stack:* HTML5, CSS3, Vanilla JavaScript, REST API, JWT Authentication, Vercel Rewrites, JSON Localization.
   * *Key Narrative:* Lightweight, high-performance customer-facing portal providing instant freight quote estimation and real-time shipment status tracking across English and Vietnamese users.

### 3. What Content is 100% Complete
* **Bilingual Copy:** Full English and Vietnamese parallel texts for hero headlines, biographies, philosophy pillars, categorized tech groups, journey phases, commercial services, contact forms, and case study narratives (Overview, Problem, Solution, Role, Technical Highlights, and Business Value).
* **Skills Inventory:** 36 clearly defined tools and capabilities categorized across frontend, backend, database, auth, integrations, and product delivery.
* **Commercial Parameters:** 7 predefined inquiry categories and 6 realistic budget tiers ranging from `<$500` to `$3,000+`.

### 4. What Content is Missing or Uncertain
* **Visual Imagery:** Zero project screenshots, interface mockups, or system architecture diagrams exist in the web assets. Capturing high-resolution screenshots of the three systems is the single most urgent prerequisite for the new portfolio.
* **Live & Repository Links:** All project links currently point to `#contact`. Authentic live demo URLs or sanitized public GitHub repositories must be acquired.
* **Resume:** A standardized PDF resume is not present.
* **Testimonials:** No client testimonials or professional recommendations exist.

### 5. Media Resources on Hand
* Multi-resolution favicon asset (`app/favicon.ico`).
* Scalable vector SVG monogram mark ("B" glyph) and blueprint background graphic (`components/ui/signature-sprite.tsx`).
* 28 visual audit screenshots (`docs/audit/`) demonstrating desktop, tablet, and mobile responsive layouts, fold alignments, and 3D states for historical reference.

### 6. Canonical Content Source Files
When consulting the legacy repository, the new architect needs to read only two primary sources:
1. `data/portfolio.ts`: Contains the single source of truth for all copy in both languages.
2. `docs/PORTFOLIO_R1_REAL_PROJECTS_AUDIT_REPORT.md`: Contains the underlying architectural evidence and codebase file paths for Billy's three real-world projects.

### 7. Actions for the Owner Before Public Launch
1. Confirm brand name publication rights for "UniWave" and "Truyền Thuyết Champong".
2. Capture 3–5 real screenshots per project and export a modern CV / resume PDF.
3. Clarify whether to highlight mobile development or focus purely on fullstack web systems.

```
================================================================================
                       END OF AUDIT REPORT
================================================================================
```


# Billy Portfolio local showcase walkthrough

## Presenter opening

English:

> I’m Billy Tran, an independent developer and technical consultant. I build distinctive interfaces around the workflows, data, and business rules that make software dependable. This portfolio shows that approach across logistics, hospitality, and bilingual customer tools. The diagrams are conceptual explanations; where real client media or measured outcomes are unavailable, the portfolio says so directly.

Vietnamese:

> Tôi là Billy Tran, lập trình viên độc lập và tư vấn kỹ thuật. Tôi thiết kế giao diện giàu bản sắc dựa trên quy trình, dữ liệu và quy tắc nghiệp vụ để sản phẩm vừa rõ ràng vừa đáng tin cậy. Portfolio này thể hiện cách tiếp cận đó trong logistics, hospitality và công cụ khách hàng song ngữ. Các sơ đồ là phần giải thích khái niệm; nơi chưa có hình ảnh thực tế hoặc kết quả đo lường được phê duyệt, portfolio nêu rõ giới hạn đó.

## Local production startup

Open Windows PowerShell and run:

```powershell
Set-Location 'F:\Coding\Web development\Personal Portfolio\billy-portfolio'
node --version
npm.cmd --version
```

Expected verified runtime: Node.js 24.19.0 and npm 10.8.1. If dependencies are missing or need an exact lockfile restore:

```powershell
npm.cmd ci
```

Build and start the local production server:

```powershell
npm.cmd run build
npm.cmd run start -- --hostname 127.0.0.1 --port 3100
```

Open the English or Vietnamese route:

```powershell
Start-Process 'http://127.0.0.1:3100/en'
Start-Process 'http://127.0.0.1:3100/vi'
```

Stop the server with `Ctrl+C` in the server PowerShell window. Do not change the global PowerShell execution policy; use `npm.cmd` as shown.

## Recommended presentation setup

- Installed stable Chrome.
- 1440 x 1000 CSS px or a 16:10/16:9 display with browser zoom at 100%.
- A fresh tab with no private accounts or unrelated tabs visible.
- Production build completed before the audience arrives.
- Fonts allowed to settle on the first navigation.
- Contact links verified without opening private account dashboards on screen.
- Recording permission checked if the walkthrough will be captured.
- Keep `docs/phase-1-4/evidence/` available as fallback evidence.

## Short walkthrough — approximately 3–5 minutes

### 1. Identity — `/en`

Say: “The portfolio’s position is simple: distinctive interfaces, dependable systems. The opening diagram connects UX, system, data, and trust without turning the page into a generic technology showcase.”

Point out the work and contact actions. Do not wait for motion before speaking; all essential content is already readable.

### 2. System Folio — homepage Proof section

Scroll to System Folio. Select `System`, then `Evidence`.

Say: “The same body of work can be read through the human experience, the operating structure, or the evidence behind a claim. The interaction changes emphasis without changing the underlying truth.”

Evidence boundary: the spatial field is an authored conceptual model, not a production architecture diagram.

### 3. Freight — `/en/work/freight-operations`

Use the chapter navigation to open Cross-Section. Select `System`.

Say: “Freight is the flagship engineering story. A visible job action connects to workflow rules, dependent records, roles, and evidence. The diagram explains supported relationships; it does not claim to replay a real transaction.”

Move Workflow Trace to `Reporting readiness` if time allows.

### 4. Hospitality — `/en/work/hospitality-platform#experience`

Select the final stage.

Say: “Hospitality uses a warmer visual language and frames reservation as a conversation between guest intent, business rules, and staff operations.”

Avoid claims about conversion, booking volume, or private customer data.

### 5. Client Portal — `/en/work/logistics-client-portal#experience`

Select `Localized output`.

Say: “The portal keeps a deliberately lightweight frontend story: a user request, visible interface state, a generic API boundary, and parallel EN/VI presentation.”

Avoid implying a larger backend or complete security proof.

### 6. Contact — `/en#contact`

Say: “The closing invitation is for product interfaces, business software, and collaboration that needs both design sensitivity and systems thinking.”

Show, but do not need to open, the email, GitHub, and LinkedIn actions.

## Detailed walkthrough — approximately 7–10 minutes

### Scene 1 — professional identity

- Open `/en` from a fresh session.
- Explain the editorial identity and interface/operation diagram.
- Mention that the frontend is locally production-built but not deployed.

### Scene 2 — creative capability

- Scroll to System Folio.
- Activate Experience, System, and Evidence in order.
- Select one spatial layer such as Trust.
- Explain that rapid repeated input is supported and reduced motion preserves final states.

### Scene 3 — selected work

- Show all three project cards.
- Freight: technical ledger and operational relationships.
- Hospitality: guest-to-staff brand and reservation composition.
- Client Portal: bilingual request/API boundary.

### Scene 4 — Freight system judgment

- Open the Freight case study through the actual work link.
- Introduce the operational context and documented responsibility.
- Use the chapter navigation to reach Cross-Section.
- Move through Experience, System, and Evidence.
- Explain interface, workflow, records, and trust as related concerns.

### Scene 5 — Freight workflow

- Advance Workflow Trace through Job record, Shipping details, Charge records, Role visibility, and Reporting readiness.
- State that the sequence is representative and requires owner validation for any literal production interpretation.

### Scene 6 — Hospitality experience

- Open Hospitality.
- Explain the distinct visual atmosphere.
- Move through Guest intent, Business rule, and Operational outcome.
- Connect public clarity to staff-facing operations without claiming real customer records.

### Scene 7 — bilingual engineering

- Open Client Portal.
- Move through User request, Interface state, API boundary, and Localized output.
- Use the locale switch or open `/vi/work/logistics-client-portal` to show parallel localization.
- Keep API and framework terms intact where technically appropriate.

### Scene 8 — evidence and contact

- Show one conceptual evidence frame and its classification.
- Explain that no approved real project media is currently published.
- Return to Contact and close with the kind of collaboration the portfolio supports.

## Project presenter cards

### Freight Operations Platform

- Problem/context: operational information can fragment across spreadsheets, copied records, and role-specific processes.
- Supported responsibility: full-stack structure across interface, backend, relational data, type-safe flows, and role-aware behavior.
- Technical choices: Next.js, TypeScript, PostgreSQL, Drizzle ORM.
- Distinctive interaction: Operational Cross-Section plus Workflow Trace.
- Evidence available: documented technology/responsibility context and conceptual public diagrams.
- Avoid: literal production architecture, customer data, scale, efficiency metrics, or unverified business outcomes.
- Transition: “The same systems thinking becomes a very different customer experience in Hospitality.”

### Hospitality Brand & Reservation Platform

- Problem/context: connect brand/menu discovery and reservation intent to staff operations.
- Supported responsibility: guest/staff experience and reservation rules within the documented project scope.
- Technical choices: ASP.NET Core MVC, C#, PostgreSQL, Entity Framework Core, Cloudinary.
- Distinctive interaction: three-stage guest-to-staff decision sequence.
- Evidence available: conceptual relationship model and source-grounded project narrative.
- Avoid: real booking algorithms, conversion, booking volume, or customer records.
- Transition: “The portal strips the presentation back further to focus on localization and integration boundaries.”

### Bilingual Logistics Client Portal

- Problem/context: provide focused bilingual tracking/quotation-oriented interface flows.
- Supported responsibility: lightweight localized frontend and generic REST relationship.
- Technical choices: HTML5, CSS3, JavaScript, REST APIs.
- Distinctive interaction: EN/VI request-state-API sequence.
- Evidence available: sanitized conceptual model and technology context.
- Avoid: actual endpoints, tokens, payloads, customer data, or complete backend security claims.
- Transition: “Together, the three projects show design range without losing engineering discipline.”

## Vietnamese scene prompts

- Hero: “Giao diện tạo ấn tượng đầu tiên, nhưng quy trình, dữ liệu và quy tắc nghiệp vụ mới giữ cho sản phẩm đáng tin cậy.”
- System Folio: “Ba góc nhìn Trải nghiệm, Hệ thống và Bằng chứng thay đổi trọng tâm, không thay đổi bản chất của dự án.”
- Freight: “Cross-Section cho thấy một thao tác trên giao diện liên quan tới quy trình, bản ghi và ranh giới tin cậy như thế nào.”
- Hospitality: “Luồng ba bước kết nối ý định của khách, quy tắc kinh doanh và kết quả vận hành.”
- Client Portal: “EN và VI là hai cách trình bày song song của cùng một trạng thái hệ thống.”
- Contact: “Tôi quan tâm tới các dự án cần cả chất lượng giao diện và tư duy hệ thống.”

## Demo preparation checklist

- [ ] Node and npm versions checked.
- [ ] Dependencies restored from the lockfile if needed.
- [ ] Production build passes.
- [ ] Local server runs at `127.0.0.1:3100`.
- [ ] `/en` and `/vi` load.
- [ ] Browser zoom is 100% for the primary walkthrough.
- [ ] Fonts have loaded before recording.
- [ ] System Folio, Freight, Hospitality, and Client Portal controls work.
- [ ] Contact destinations are present.
- [ ] No development toolbar is visible.
- [ ] No private tabs, credentials, or client systems are visible.
- [ ] Screen-recording permission is checked.
- [ ] Fallback screenshots are available.
- [ ] The presenter remembers that conceptual diagrams are not real product screenshots.
- [ ] The presenter does not describe the local build as publicly launched.

## Fallbacks

- If live motion capture is unreliable, continue with the actual application and use the curated settled screenshots afterward. Do not describe screenshots as live footage.
- If an optional browser engine is unavailable on the presentation machine, use installed stable Chrome; do not claim that browser was tested there.
- If the network is unavailable, the already built local app remains accessible at the loopback address.
- If reduced motion is enabled by the operating system, continue normally; the selected states remain semantically and visually equivalent.

## Readiness boundary

This guide supports a **local showcase**. It does not authorize GitHub publication, deployment, client-media release, indexing, or a public launch.

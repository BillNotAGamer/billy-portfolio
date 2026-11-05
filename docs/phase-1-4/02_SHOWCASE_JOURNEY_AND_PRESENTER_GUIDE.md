# Phase 1.4 showcase journey and presenter guide

The direct owner-facing walkthrough is [SHOWCASE_WALKTHROUGH_GUIDE.md](./SHOWCASE_WALKTHROUGH_GUIDE.md). This document records the presentation architecture and why each scene is included.

## Demonstration progression

1. **Professional identity:** open `/en` and state the positioning, “Distinctive interfaces. Dependable systems.”
2. **Creative capability:** demonstrate System Folio through Experience, System, and Evidence.
3. **Selected work:** show how Freight, Hospitality, and Client Portal use distinct visual languages.
4. **Full-stack engineering:** open Freight and switch the Operational Cross-Section to System.
5. **Business workflow:** move Workflow Trace from the first stage to Reporting readiness.
6. **Product/brand experience:** open Hospitality and move from Guest intent to Operational outcome.
7. **Bilingual engineering:** open Client Portal and show the Localized output state.
8. **Commercial contact:** return to `/#contact` and show the direct contact actions.

This is a recommended narrative, not a forced interface flow. Normal browsing, deep links, back/forward, and chapter links remain available.

## Presenter timing

- Short format: 3–5 minutes. Use the Hero, System Folio Evidence mode, Freight System lens, one state each from Hospitality and Client Portal, and Contact.
- Detailed format: 7–10 minutes. Add Selected Work, all System Folio modes, Freight Workflow Trace, evidence boundaries, the locale switch, and responsive screenshots.

## Project explanation notes

### Freight Operations

- Context: an operational workspace connecting freight records, charges, role-aware visibility, and reporting-ready data.
- Supported work: interface, backend, relational data, and workflow responsibilities documented by the existing portfolio sources.
- Technical choices shown: Next.js, TypeScript, PostgreSQL, Drizzle ORM, record relationships, roles, and workflow states.
- Demonstration: switch Cross-Section from Experience to System, then advance Workflow Trace.
- Evidence boundary: diagrams are conceptual explanations, not literal production transactions or a verified architecture trace.

### Hospitality Platform

- Context: a public brand/menu/reservation experience connected to staff-facing administration.
- Supported work: guest intent, reservation rules, and operational response within the documented project scope.
- Technical choices shown: ASP.NET Core MVC, C#, PostgreSQL, Entity Framework Core, and Cloudinary.
- Demonstration: advance from Guest intent through Business rule to Operational outcome.
- Claims to avoid: conversion rates, booking volume, private customer data, or a real booking algorithm.

### Bilingual Client Portal

- Context: a focused bilingual surface for tracking, quotation estimation, and authentication-aware interface flows.
- Supported work: lightweight frontend, localized presentation, and a generic REST request/response boundary.
- Technical choices shown: HTML5, CSS3, JavaScript, and REST APIs.
- Demonstration: advance to Localized output and explain that EN/VI are parallel presentation states.
- Claims to avoid: complete backend security proof, real endpoints, credentials, payloads, or customer records.

## Local run and rehearsal

Use the production-mode startup commands in the walkthrough guide. Recommended conditions are installed stable Chrome, a fresh profile or clean tab, 1440 x 1000 CSS px, 100% zoom, and `http://127.0.0.1:3100/en`.

The automated rehearsal visited every scene, activated the real controls, used keyboard fragment navigation, switched locale, verified contact destinations, and recorded no relevant console, page, or request errors.

## English and Vietnamese talking points

English opening: “I build expressive interfaces around the workflows, data, and business rules that make software dependable. These three projects show the same discipline across logistics, hospitality, and bilingual customer tooling.”

Vietnamese opening: “Tôi thiết kế giao diện giàu bản sắc dựa trên quy trình, dữ liệu và quy tắc nghiệp vụ để sản phẩm vừa rõ ràng vừa đáng tin cậy. Ba dự án này thể hiện cách tiếp cận đó trong logistics, hospitality và công cụ khách hàng song ngữ.”

When presenting in Vietnamese, keep established technical names such as API, JWT, Next.js, PostgreSQL, and framework names. Do not translate them into misleading equivalents.

## Evidence limitations

- No owner-approved real client screenshots or videos are available.
- All project diagrams shown publicly are conceptual and labeled.
- No production metrics or client outcomes are claimed.
- Browser-emulated mobile evidence is not physical-device evidence.
- Playwright WebKit coverage is not physical Safari/iPhone coverage.
- The local production build is not a public deployment.

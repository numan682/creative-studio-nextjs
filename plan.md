

## 1. Project Architecture & File Structure

**Philosophy:** Adoption of **Domain-Driven Design (DDD)** over simple technical grouping. The `app` directory is strictly for routing; business logic must live outside of it.

* **`src/app` (Router Layer):**
* Contains **only** `page.tsx`, `layout.tsx`, and `not-found.tsx`.
* **Prohibited:** Defining complex components, hooks, or API logic directly inside `app` folders.
* **Mandatory:** Every dynamic route folder (e.g., `[slug]`) must include `generateStaticParams` to ensure full Static Site Generation (SSG) at build time.


* **`src/features` (Domain Layer):**
* Code must be grouped by business feature (e.g., `features/blog`, `features/landing`, `features/contact`).
* Each feature folder must be self-contained, owning its specific `components`, `hooks`, and `types`.


* **`src/core` (Service Layer - Object Oriented):**
* **Strict OOP Mandate:** All data fetching (even from local Markdown/JSON files or CMS) must be handled by Class-based Services (e.g., `BlogService`, `ConfigService`).
* **Singleton Pattern:** Instantiate these services once to ensure consistent data handling during the build process.


* **`src/shared` (UI & Utils):**
* Only truly generic, atomic UI components (Buttons, Inputs, Cards) reside here.
* Global utilities (Date formatters, String helpers) live here.



## 2. Object-Oriented Data Handling & Reusability

**Goal:** Decouple the "View" (React) from the "Data" (Build Logic).

* **The Service Repository Pattern:**
* **Rule:** Components never fetch data directly.
* **Implementation:** Create TypeScript classes (e.g., `PostRepository`) with typed methods like `getAllPosts()` or `getPostBySlug()`.
* **Benefit:** If the data source changes (e.g., from local Markdown to a Headless CMS), you only update the Class, not the React components.


* **Data Transfer Objects (DTOs):**
* Define strict Interfaces for all data models.
* Services must return "sanitized" data that matches these interfaces exactly, stripping away unused API fields before they reach the component tree.


* **Component Composition:**
* Avoid "Prop Drilling" (passing data down 5 levels).
* Use **Component Composition** (passing components as `children` or props) to keep the architecture flat and reusable.



## 3. Asset & Image Optimization (Critical)

**Goal:** Zero Layout Shift (CLS) and smallest possible payload.

* **Next.js Image Component Enforcement:**
* Usage of the standard HTML `<img>` tag is **strictly prohibited**.
* All images must use `next/image`.
* **Mandatory Props:** All images must have `alt` text and explicitly defined `sizes` (e.g., `(max-width: 768px) 100vw, 50vw`) to prevent mobile devices from downloading desktop-resolution files.


* **Format Strategy:**
* Configure `next.config.js` to prioritize `AVIF` and `WebP` formats.
* SVGs should be used for all icons and simple illustrations (imported as React components).


* **Font Optimization:**
* Use `next/font/google` or `next/font/local`.
* **Prohibited:** Using external stylesheets (CDN links) for fonts. Fonts must be self-hosted or optimized at build time to prevent Flash of Unstyled Text (FOUT).



## 4. Code Optimization & Performance

**Goal:** 100/100 Lighthouse Score.

* **Tree Shaking & Barrel Files:**
* Avoid "Barrel Files" (index.ts exporting everything) in the `app` directory, as they can break tree-shaking. Use direct imports for page-level components.


* **Bundle Analysis:**
* Use `next/dynamic` for any heavy UI elements that are not visible immediately (e.g., complex carousels, maps, or heavy animations). These should not be part of the initial JavaScript bundle.


* **CSS Strategy:**
* Use Tailwind CSS.
* **Strict Constraint:** No dynamic string concatenation for class names. Use a utility like `clsx` or `tailwind-merge` to ensure classes are generated deterministically and purged correctly.



## 5. SEO & Structured Data (Static Context)

**Goal:** Machine-readable content that dominates search results.

* **Dynamic Metadata:**
* Every `page.tsx` must export a `generateMetadata` function.
* Titles must follow a template: `"{Page Title} | {Brand Name}"`.


* **Structured Data (JSON-LD):**
* Implement strictly typed JSON-LD scripts for every page type (e.g., `Organization`, `Article`, `BreadcrumbList`).
* This helps search engines understand the "Entity" behind the page.


* **Canonicalization:**
* Every page must self-reference its canonical URL in the metadata to prevent duplicate content issues.



## 6. Security (Static & Build-Time)

**Goal:** Minimize attack surface.

* **Dependency Auditing:**
* Since it is a static site, security relies heavily on the build pipeline. Run `npm audit` in the CI/CD pipeline.
* **Sanitization:** All content rendered from external sources (Markdown, CMS) must be sanitized (e.g., using `dompurify`) at build time to prevent XSS injection in the generated HTML.


* **Headers & CSP:**
* Configure `next.config.js` to inject security headers (Content Security Policy, X-Frame-Options, X-Content-Type-Options) even for static exports.



---

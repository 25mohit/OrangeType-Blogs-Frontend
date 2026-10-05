# OrangeType Frontend Redesign SOP

**Document status:** Approved design baseline for implementation  
**Version:** 1.0  
**Prepared:** 4 October 2026  
**Working branch:** `feat/orangetype-frontend-redesign`  
**Scope:** Complete redesign of the public reading experience, discovery, authentication, writer tools, profiles, notifications, settings, and utility pages.

---

## 1. Purpose

This document is the source of truth for the OrangeType frontend redesign. It defines the product direction, information architecture, visual system, interaction rules, reusable components, page-level requirements, accessibility standard, performance budget, and implementation sequence.

The redesign must make OrangeType feel like a credible, modern publishing platform—not a collection of unrelated cards. Every screen should support one of three core jobs:

1. **Discover:** Find a useful story or writer quickly.
2. **Read:** Consume long-form content comfortably and understand who created it.
3. **Publish:** Move from an idea to a reliable published article with minimal friction.

Orange remains the identifying color. It is used for emphasis, progress, active states, and primary actions—not as decoration on every surface.

---

## 2. Product position

### 2.1 Product promise

> OrangeType is a focused publishing community for practical stories about technology, tools, productivity, design, and the craft of typing.

### 2.2 Primary audiences

| Audience | Primary job | Main concern | Design response |
|---|---|---|---|
| Reader | Find and understand useful writing | Relevance, credibility, reading comfort | Strong hierarchy, predictable metadata, quiet article layout |
| Writer | Draft, publish, and manage posts | Confidence, status, speed, recovery | Distraction-light editor, autosave feedback, explicit post states |
| Community member | Follow writers and retain useful posts | Continuity, identity, feedback | Saved list, following feed, useful notifications |
| Visitor | Decide whether the platform is valuable | Trust and orientation | Clear proposition, representative content, low-pressure signup |

### 2.3 Experience attributes

Every design decision should reinforce these five attributes:

- **Editorial:** Typography and content lead; chrome recedes.
- **Practical:** Controls are obvious, labels are plain, and actions have predictable outcomes.
- **Warm:** Orange and warm neutrals give the product character without reducing readability.
- **Credible:** Consistent spacing, restrained effects, real metadata, and polished states build trust.
- **Fast:** Search, navigation, and publishing acknowledge input immediately.

### 2.4 Non-goals for this redesign

- Do not imitate a specific competitor's visual identity.
- Do not introduce a marketplace, paid subscriptions, or publication teams without corresponding backend scope.
- Do not hide core navigation behind novelty interactions.
- Do not use gradients, glass effects, floating cards, or animation as default styling.
- Do not make dark mode a launch blocker. Tokens must support it later, but the first release is a complete light theme.

---

## 3. Research synthesis

Research was conducted against current official product and support material, focusing on product structure and interaction patterns rather than surface styling.

### 3.1 Products reviewed

| Product | Pattern worth adopting | Pattern to avoid or adapt |
|---|---|---|
| Medium | Reading-first article pages, author context, topics, highlights/bookmarks | Generic identity and weak differentiation between publications |
| Substack | Integrated publish/discover/read loop, saved posts, activity, direct subscriptions | Dense social features competing with the writing task |
| Ghost | Calm editor, contextual controls, rich content cards, ownership and membership clarity | Admin-oriented complexity that OrangeType does not yet need |
| Hashnode | Developer-focused discovery, strong technical author identity, custom publication ownership | Feature density and multiple product modes in primary navigation |
| WordPress.com Reader | Following feed, read/unread status, discover/search separation, explicit library concepts | Large sidebar taxonomy that would overwhelm OrangeType's current scope |
| beehiiv | Publication growth framing, strong editor-to-audience workflow, actionable analytics | Newsletter-business features unrelated to the current blog community |

### 3.2 Findings that inform OrangeType

1. **Reading quality is the product foundation.** Mature platforms reserve a narrow measure for article copy and separate content from supporting controls.
2. **Discovery needs more than a grid.** Search, topic filters, latest/popular views, writer identity, and meaningful metadata should work as one system.
3. **The writer workspace is different from the reader website.** It can share tokens and components while using a task-focused shell.
4. **State must be visible.** Draft, scheduled, published, inactive, unread, saved, followed, and autosaved are product states—not decorative badges.
5. **Identity should be human.** Names, avatars, short biographies, expertise, and follow controls should be clearer than internal IDs.
6. **Community feedback must be useful, not noisy.** Notifications should name the person, action, target story, age, and read status.
7. **URLs are interface state.** Search queries, filters, tabs, and pagination must remain shareable and recover after refresh/back navigation.

### 3.3 Primary sources

- [Substack features](https://substack.com/features): integrated writing, discovery, reading, comments, saved posts, search, scheduling, and notifications.
- [Ghost product](https://ghost.org/) and [Ghost manual](https://ghost.org/help/manual/): editor, publishing, memberships, analytics, and audience ownership.
- [Medium usage guide](https://help.medium.com/hc/en-us/articles/225168028-Using-Medium) and [profiles vs publications](https://help.medium.com/hc/en-us/articles/360051364454-Differences-between-a-profile-and-a-publication): discovery, reading, identity, and publication structure.
- [Hashnode blog setup](https://docs.hashnode.com/blogs/getting-started/creating-a-blog) and [Hashnode publishing platform](https://hashnode.com/): developer publishing, author onboarding, and owned blogs.
- [WordPress.com Reader](https://wordpress.com/support/reader/) and [Reader recommendations](https://wordpress.com/support/reader/reader-recommendations/): feeds, saved context, discoverability, and read/unread behavior.
- [WordPress block patterns](https://wordpress.com/support/wordpress-editor/block-pattern/): reusable, responsive publishing structures.
- [beehiiv product updates](https://product.beehiiv.com/) and [recommendations](https://www.beehiiv.com/features/recommendations): publication growth and audience workflows.
- [WCAG 2.2 Understanding Documents](https://www.w3.org/WAI/WCAG22/Understanding/), [focus appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance), and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast): accessibility acceptance criteria.
- [Apple design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles): hierarchy, consistency, adaptability, and user agency.
- [Web Vitals measurement](https://web.dev/articles/vitals-measurement-getting-started): field and lab performance validation.

---

## 4. Current-state audit

### 4.1 What should be preserved

- Next.js App Router structure and server-rendered content pages.
- URL-backed profile tab, category, and pagination behavior.
- Blog search with result previews and cover images.
- Date, reading-time, and view metadata with icons.
- Notification read/unread data and links to relevant content or actor.
- Existing blog lifecycle: draft, scheduled, published, and inactive.
- Favorite, like, follow, comment, RSS, sitemap, and SEO capabilities.
- Reduced-motion support and existing semantic markup where correct.

### 4.2 Main experience problems

| Area | Current problem | Required correction |
|---|---|---|
| Visual language | Many radii, shadows, gradients, pills, and border styles compete | One restrained token system with fewer surface levels |
| Typography | Display and UI typography vary without a stable scale | Defined editorial and interface type roles |
| Header | Large floating treatment consumes attention and changes visually across contexts | Stable, compact global header with explicit responsive behavior |
| Home | Hero is oversized relative to proof of content value | Put representative stories and topic discovery above the fold sooner |
| Cards | Nearly every object is card-shaped and hover-lifted | Use rows, editorial lists, and cards according to content density |
| Metadata | Date, duration, and views sometimes look like unrelated chips | Use one compact metadata line with icons and subtle semantic color |
| Profile | Sidebar, section selector, status filters, and categories create stacked navigation | Separate public identity from a clear writer dashboard hierarchy |
| Search | Overlay position, focus treatment, browser autocomplete, and result hierarchy feel unfinished | Command-style search panel near top with controlled suggestions and keyboard support |
| Notifications | Popup and full page differ from surrounding product language | Use a shared notification row and a clear inbox-style page |
| Editor | Form-like shell and generic Quill styling do not feel like a publishing workspace | Dedicated writing shell, content-first canvas, persistent save/publish state |
| Responsive design | Desktop compositions collapse rather than intentionally reflow | Specify mobile information priority and control transformations |
| Empty/loading/error states | Copy and visual treatment differ by page | Shared state components with recovery actions |

### 4.3 Repository hygiene baseline

- `.env`, `.env.*`, `*.tsbuildinfo`, `node_modules`, `.next`, and `orangetype-scheduler.zip` are ignored.
- `.env.example` remains tracked because it documents required variables without secrets.
- Generated build information and archives must not be added to redesign commits.
- Every implementation PR must begin with a clean `git status` check and avoid unrelated backend changes.

---

## 5. Information architecture

### 5.1 Global navigation

**Desktop header**

- Left: OrangeType wordmark linked to Home.
- Center: `Discover`, `Latest`, and `Writers` as compact text links.
- Right: Search trigger, `Write` primary action, notifications, and account menu.
- Logged out: Search, `Sign in`, and `Start writing`.

**Mobile header**

- Wordmark, Search, and account/menu trigger only.
- Bottom navigation for signed-in users: `Home`, `Discover`, `Write`, `Saved`, `Profile`.
- Notifications remain in the account/menu surface with an unread badge.

Explore and Authors should not be duplicated or arbitrarily removed: rename and place them according to user intent (`Discover`, `Writers`) and expose only one navigation path per destination.

### 5.2 Route model

| Product area | Routes | Shell |
|---|---|---|
| Discovery | `/`, `/latest-posts`, `/most-viewed-posts`, `/search`, `/authors` | Reader shell |
| Reading | `/blog/[slug]`, `/u/[publicId]` | Reader shell |
| Account | `/profile`, `/notifications`, `/account-settings` | Account/workspace shell |
| Publishing | `/write`, `/edit/[slug]`, `/preview/[slug]` | Writer shell |
| Authentication | `/login`, `/register`, `/forgot-password`, `/reset-password` | Focused auth shell |
| Trust and utility | `/terms`, `/privacy-policy`, `/status`, `/sitemap`, not-found | Reader shell, simplified content template |

### 5.3 URL state contract

- Search: `/search?q=keyboard&page=2`
- Discovery: `/latest-posts?category=software&page=2`
- Public profile: `/u/[publicId]?category=designing&page=2`
- Own profile: `/profile?section=blogs&status=published&category=typing&page=2`
- Notifications: `/notifications?filter=unread`
- Filters reset `page` to `1`.
- Default values should be omitted from the URL where doing so remains unambiguous.
- Back/forward navigation must restore the visible UI without refetch loops or state mismatch.

---

## 6. Visual design system: “Warm Editorial Utility”

### 6.1 Color tokens

Use semantic CSS variables rather than Tailwind color names in feature components.

| Token | Light value | Use |
|---|---:|---|
| `--color-canvas` | `#FCFBF9` | App background |
| `--color-surface` | `#FFFFFF` | Primary surface |
| `--color-surface-subtle` | `#F7F5F2` | Secondary panels, skeletons |
| `--color-ink` | `#171512` | Primary text |
| `--color-ink-muted` | `#625E57` | Secondary text |
| `--color-ink-faint` | `#8A847C` | Tertiary metadata |
| `--color-border` | `#E7E2DC` | Standard divider/border |
| `--color-border-strong` | `#CBC3BA` | Emphasized boundaries |
| `--color-orange-50` | `#FFF5ED` | Selected background |
| `--color-orange-100` | `#FFE4D1` | Warm highlight |
| `--color-orange-500` | `#F5661B` | Brand primary |
| `--color-orange-600` | `#D94E0B` | Accessible text/action orange |
| `--color-orange-700` | `#AD3907` | Pressed/high-contrast orange |
| `--color-blue-50` | `#EFF6FF` | Reading-time subtle background when needed |
| `--color-blue-700` | `#1D4ED8` | Informational state |
| `--color-green-700` | `#15803D` | Success/published |
| `--color-amber-700` | `#B45309` | Scheduled/warning |
| `--color-red-700` | `#B91C1C` | Destructive/error |
| `--color-focus` | `#2563EB` | Universal focus indicator |

Rules:

- Primary body text is ink, not navy or pure black.
- Orange text on white uses `orange-600` or darker; `orange-500` is for filled controls and graphics.
- Date, duration, and views are not three saturated pills. Default metadata is a neutral inline group. Small tinted backgrounds may be used only in promotional cards where separation adds value.
- Destructive actions never use orange; use red with explicit wording and confirmation.
- Gradients are limited to illustration artwork or rare marketing moments, never form focus states or core containers.

### 6.2 Typography

Recommended families:

- **Interface:** `Inter` variable, fallback `system-ui, sans-serif`.
- **Editorial:** `Source Serif 4` variable, fallback `Georgia, serif`.
- **Code:** `JetBrains Mono`, fallback `ui-monospace, monospace`.

Load fonts through `next/font` and self-host/subset when practical.

| Role | Desktop | Mobile | Line height | Family |
|---|---:|---:|---:|---|
| Display | 64 px / 700 | 42 px / 700 | 1.02 | Editorial |
| Page title | 44 px / 700 | 34 px / 700 | 1.10 | Editorial |
| Article title | 52 px / 700 | 36 px / 700 | 1.08 | Editorial |
| Section title | 30 px / 700 | 26 px / 700 | 1.18 | Editorial |
| Card title | 22 px / 700 | 20 px / 700 | 1.25 | Editorial |
| Body large | 18 px / 400 | 17 px / 400 | 1.65 | Interface |
| Article body | 20 px / 400 | 18 px / 400 | 1.75 | Editorial |
| Body | 16 px / 400 | 16 px / 400 | 1.55 | Interface |
| UI label | 14 px / 600 | 14 px / 600 | 1.3 | Interface |
| Metadata | 13 px / 500 | 13 px / 500 | 1.3 | Interface |

Rules:

- Use sentence case. Do not use all caps for normal section headings or categories.
- Letter spacing above `0.08em` is reserved for short eyebrows only.
- Article paragraphs use a maximum line length of `68ch`.
- Interface copy uses a maximum comfortable line length of `75ch`.

### 6.3 Spacing and layout

- Base unit: `4px`.
- Allowed spacing scale: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96`.
- Page container: maximum `1280px`, with `24px` desktop and `16px` mobile gutters.
- Reading column: `720px` maximum.
- Supporting article rail: `240px`, only when viewport permits.
- Standard section gap: `64px` desktop, `40px` tablet, `32px` mobile.
- Touch targets: minimum `44 × 44px`.

Breakpoints describe layout changes, not device names:

- `0–639px`: single column, compact header, bottom navigation.
- `640–899px`: wider single column, two-column card grids where useful.
- `900–1199px`: desktop navigation, optional supporting rail.
- `1200px+`: full editorial grids and sticky secondary navigation.

### 6.4 Shape, border, and elevation

- Inputs/buttons: `10px` radius.
- Content cards/panels: `14px` radius.
- Large modal: `18px` radius.
- Avatars and status dots: fully round.
- Chips may be fully round only when they behave like compact filters/tags.
- Default card: 1px border, no shadow.
- Floating overlay: `0 16px 48px rgba(23, 21, 18, 0.14)`.
- Interactive cards do not translate upward. Use border/color/image changes to signal hover.
- No nested cards unless the inner object has independent selection or navigation.

### 6.5 Iconography

- Use Lucide as the core icon library; it already fits the line-based interface and avoids a needless dependency migration.
- Standard sizes: `16px` metadata, `18–20px` controls, `24px` prominent actions.
- Stroke width: `1.75` or library default consistently.
- Icons supplement visible labels for unfamiliar actions. Icon-only buttons require accessible names and tooltips on hover/focus.
- Calendar = date, Clock = reading time, Eye = views. Do not swap these metaphors between pages.

### 6.6 Motion

- Micro-interactions: `120–180ms`.
- Overlay entrance: `180–240ms` with opacity and small vertical movement (`8px` maximum).
- Page-level decorative animation is optional, never required to understand content.
- Never animate layout dimensions for long lists.
- Respect `prefers-reduced-motion`; remove transforms and smooth scrolling.

---

## 7. Component architecture

### 7.1 Layers

1. **Tokens:** colors, typography, spacing, radius, elevation, motion, z-index.
2. **Primitives:** Button, IconButton, Input, Textarea, Select, Checkbox, Radio, Switch, Badge, Avatar, Divider, Skeleton.
3. **Composites:** SearchField, MetadataLine, AuthorByline, TopicFilter, Pagination, NotificationRow, EmptyState, InlineMessage.
4. **Patterns:** PostCard, PostRow, WriterCard, ProfileHeader, CommentThread, EditorToolbar, SettingsSection.
5. **Templates:** ReaderList, Article, PublicProfile, Dashboard, Editor, Auth, Legal.

Feature pages must compose these layers; they should not invent local button, input, chip, or empty-state styling.

### 7.2 Mandatory component states

Every interactive component must define:

- Default
- Hover, where a hover-capable pointer exists
- Focus-visible
- Active/pressed
- Selected/current, if relevant
- Disabled
- Loading/busy
- Error, if the component accepts or submits data
- Success, if confirmation is local to the component

Focus uses a consistent blue indicator so it remains distinguishable from orange selection and red error states.

### 7.3 Core component specifications

#### Button

- Variants: primary, secondary, ghost, destructive, text.
- Sizes: small `36px`, medium `44px`, large `48px`.
- Primary is orange with white text; one primary action per local decision area.
- Loading retains width, shows a spinner, and uses a stable verb where helpful (`Publishing…`).

#### Post card

- Use for discovery grids, not writer-management lists.
- Entire title/cover region links to the article; author has its own profile link.
- Cover uses a stable 16:10 aspect ratio and meaningful alt text or empty alt when decorative.
- Order: cover, category, title, excerpt, byline + metadata.
- Views are de-emphasized; recency and read time are more useful during discovery.

#### Post row

- Use in search, profile management, and dense lists.
- Thumbnail is optional on mobile, fixed aspect ratio on larger screens.
- Actions use a trailing menu when more than two; destructive action is separated.
- Status badge text is explicit and semantic.

#### Metadata line

- Format: `Calendar 31 May 2026 · Clock 6 min read · Eye 1 view`.
- Pluralize correctly (`1 view`, `2 views`).
- Date is always present for published content.
- All metadata uses one semantic component and locale-aware formatting.

#### Search dialog

- Position at `clamp(88px, 12vh, 144px)` from viewport top, not vertically centered.
- Width: `min(720px, calc(100vw - 32px))`.
- Neutral overlay and neutral shadow; no colorful focus glow.
- Input uses `autocomplete="off"` for platform content search and does not expose browser personal-history suggestions.
- Start searching after 2 characters and a 200–300ms debounce.
- Results show thumbnail, title, author, category, and reading time.
- Keyboard: Up/Down navigate, Enter opens, Escape closes, focus returns to trigger.
- States: recent searches (optional), start hint, loading skeleton, results, no result, error.

#### Notification row

- Structure: type icon, actor avatar/name, action, target title, relative time, unread marker.
- Actor name is visually stronger than action copy, but uses ink rather than brand orange.
- Unread uses a subtle warm background plus dot; read uses white. Do not rely on color alone.
- Clicking marks read and opens the most relevant destination.

#### Pagination

- URL-backed, supports browser history, and uses links where server navigation is possible.
- Desktop: Previous, numbered pages when useful, Next.
- Mobile: Previous, `Page x of y`, Next.
- Disabled controls remain legible and are not focusable.

---

## 8. Page-by-page specification

### 8.1 Home `/`

**Goal:** Explain the product and get users into representative content within one viewport.

Order:

1. Compact value proposition with `Start writing` and `Explore stories`.
2. One featured story plus two secondary stories.
3. Topic rail using horizontal scroll on mobile.
4. Latest stories as an editorial list/grid.
5. Writers to follow.
6. Newsletter/community callout only if subscription works end-to-end.

Replace the oversized illustration-led hero with a content-led composition. Illustration may remain as supporting brand texture but must not occupy half of the first screen.

### 8.2 Latest `/latest-posts` and Most viewed `/most-viewed-posts`

Use a shared `ReaderList` template:

- Page title and one-sentence description.
- Segmented switch between Latest and Most viewed.
- Topic filter, sort context, result count.
- Featured first item only when there is meaningful editorial logic.
- Standard post grid/rows and URL-backed pagination.

### 8.3 Search `/search`

- Search field remains visible at top with current query.
- Show query summary and result count.
- Highlight matched text accessibly without reducing contrast.
- Result rows include thumbnail, title, excerpt, author, category, date, and read time.
- Provide relevant recovery: change query, clear filters, or browse popular topics.
- Search overlay and search page share result-item components.

### 8.4 Writers `/authors`

- Intro and search/filter for writers.
- Writer cards prioritize avatar, name, short expertise/bio, recent topics, post count, follower count, and Follow.
- Do not expose public IDs as primary content.
- Empty biographies use no filler sentence; omit the region or prompt the owner privately.

### 8.5 Article `/blog/[slug]`

Order:

1. Breadcrumb/topic.
2. Title and excerpt/deck.
3. Author byline, publication date, updated date when materially changed, read time.
4. Cover image with stable dimensions.
5. Article body (`68ch`).
6. Tags.
7. Like, save, share actions in a consistent action bar.
8. Author card and Follow.
9. Comments.
10. Related stories.

Desktop may use a sticky left action rail and right table of contents only for sufficiently long posts. Mobile uses a non-sticky action row below the byline and after the article. Code blocks have copy controls, horizontal overflow, and visible language labels where available.

### 8.6 Public profile `/u/[publicId]`

- Profile header: avatar, name, bio, social links, Follow, post/follower counts.
- Tabs: `Stories` and `About` only if content exists.
- Category filtering is secondary to the main profile identity.
- Use post rows for density; preserve URL-backed pagination and category state.
- Avoid a large enclosing card around the whole page.

### 8.7 Own profile `/profile`

Rename conceptually to **Workspace** in navigation while retaining the route initially.

Desktop layout:

- Compact identity header across the top.
- Left workspace navigation: Stories, Saved, Following.
- Main content area.

Mobile layout:

- Identity summary.
- Three equal tabs: Stories, Saved, Following.
- Filters become a horizontal scroll row or bottom sheet.

Stories includes status tabs (Published, Drafts, Scheduled, Inactive), topic filter, count, and post-management rows. Do not stack section tabs, status pills, category pills, and a card header as four competing navigation layers.

Use labels consistently: **Stories**, **Saved**, **Following**. Avoid mixing `Blogs`, `Favorites`, and `Favourite Blogs`.

### 8.8 Notifications `/notifications`

- Page header with title, unread count, and `Mark all as read` when applicable.
- Filters: All, Unread.
- Notification rows grouped by `Today`, `This week`, and `Earlier` when volume supports it.
- Read and unread states match the notification popup.
- No decorative gradient header or oversized summary card.
- Empty state explains what activity will appear.

### 8.9 Account settings `/account-settings`

- Left section navigation on desktop; select/menu on mobile.
- Sections: Profile, Social links, Password & security, Session.
- One card/surface per form section, not one giant form card.
- Save controls appear at the end of each independently savable section.
- Use inline validation, visible success confirmation, and unsaved-change protection.
- Avatar should support upload/preview if the backend permits; URL input can remain an advanced fallback.

### 8.10 Writer `/write` and `/edit/[slug]`

Use a dedicated writer shell without the consumer footer.

- Top bar: back, document status, autosave state, Preview, Publish/Update.
- Canvas: title, subtitle/excerpt, cover, body.
- Secondary settings in a right drawer: category, tags, slug, schedule, SEO preview, status.
- Body width mirrors the published reading measure.
- Toolbar is sticky only when useful and never hides selected text.
- Autosave states: Saving, Saved with time, Offline, Save failed + Retry.
- Publishing is a review step, not an instant ambiguous button: validate cover, excerpt, category, and required fields; then confirm visibility/schedule.
- Warn before leaving only when unsaved work actually exists.

### 8.11 Preview `/preview/[slug]`

- Render the exact article template inside a preview frame.
- Persistent preview bar: `Preview`, viewport controls when useful, Back to editor, Publish/Update.
- Clearly indicate scheduled/draft content so preview cannot be mistaken for a public URL.

### 8.12 Authentication

Routes: `/login`, `/register`, `/forgot-password`, `/reset-password`.

- Focused single-column shell, no full reader navigation.
- Wordmark, concise heading, form, alternative path.
- Password requirements appear before failure and update as the user types.
- Preserve entered non-secret data after recoverable errors.
- Use explicit messages for expired reset links, duplicate email, invalid credentials, and successful email requests.
- Do not reveal whether an account exists in forgot-password responses.

### 8.13 Trust and utility pages

- `/terms`, `/privacy-policy`: shared legal template with updated date, table of contents, narrow readable measure.
- `/status`: honest service state, last checked time, component list, and neutral success styling.
- `/sitemap`: human-readable grouped links; XML sitemap remains separate.
- Not-found: plain explanation, Home, Search, and Discover actions; no oversized novelty graphic required.

---

## 9. Content and interaction writing

- Use direct labels: `Save changes`, `Publish story`, `Move to inactive`, `Mark all as read`.
- Buttons describe the result; avoid generic `Submit`, `Okay`, or ambiguous icon-only actions.
- Empty states explain why the area is empty and offer one relevant next action.
- Error messages state what failed and how to recover. Do not blame the user.
- Confirmation messages describe the completed object: `Profile changes saved`.
- Use `Story` in reader-facing navigation and `Post` only in technical/admin contexts.
- Use `Saved`, not `Favorites/Favourites`, throughout the UI.
- Dates use `31 May 2026`; exact timestamps are exposed in title text or details where relative time is shown.
- Counts use natural pluralization and compact notation only above 9,999.

---

## 10. Accessibility standard

Target **WCAG 2.2 AA** for every redesigned route.

Mandatory requirements:

- Text contrast: at least 4.5:1 for normal text and 3:1 for large text.
- UI boundaries and meaningful icons: at least 3:1 against adjacent colors.
- Focus indicators: visible, not clipped, at least the equivalent area of a 2px perimeter, and 3:1 change of contrast.
- Keyboard access for all actions, dialogs, menus, tabs, filters, editor controls, and pagination.
- Correct dialog focus trap, Escape behavior, initial focus, and focus restoration.
- A skip link targets main content.
- Heading order reflects document structure; visual size does not determine semantic level.
- Form controls have persistent labels; placeholders are examples, not labels.
- Errors are programmatically associated and summarized for multi-field submissions.
- Status updates such as autosave and search loading use appropriate live regions without excessive announcements.
- Images reserve dimensions. Informative images have useful alt text; decorative images use empty alt text.
- Color is never the only carrier of status.
- Zoom to 200% and reflow at 320 CSS px without loss of information or two-dimensional page scrolling.
- Motion is reduced when requested; no flashing or essential information encoded only in animation.
- Article content supports text selection, browser zoom, print, and reader tools.

---

## 11. Responsive behavior

Responsive work is complete only when information priority has been designed at each width.

| Pattern | Wide | Medium | Narrow |
|---|---|---|---|
| Header | Full nav and actions | Reduced links | Logo + Search + Menu; bottom nav when signed in |
| Home feature | 7/5 editorial split | 1 featured + 2 rows | Stacked, content first |
| Story grid | 3 columns | 2 columns | 1 column or compact rows |
| Article | Optional rails + 720px body | 720px body | Edge-to-edge body with 16px gutters |
| Workspace | Left nav + main | Compact left nav + main | Tabs + single column |
| Settings | Section rail + form | Section rail + form | Section select + form |
| Editor | Canvas + settings drawer | Canvas + drawer | Canvas + full-screen settings sheet |
| Search | Top-centered dialog | Top-centered dialog | Full-width top sheet |

Mobile requirements:

- No essential control appears only on hover.
- Horizontal chip rows show partial overflow or another cue that they scroll.
- Sticky controls account for safe-area insets and the software keyboard.
- Content images and code blocks cannot force whole-page overflow.
- Dialogs allow internal scroll while keeping close/navigation accessible.

---

## 12. Performance and technical quality budget

Measure representative production-like routes, not only the home page.

### 12.1 Field targets at the 75th percentile

- Largest Contentful Paint: **≤ 2.5 s**.
- Interaction to Next Paint: **≤ 200 ms**.
- Cumulative Layout Shift: **≤ 0.1**.

### 12.2 Implementation guardrails

- Prefer server components for content and initial route structure.
- Client boundaries are limited to interaction, session-dependent controls, editor, and live search.
- Use `next/image` with correct `sizes`, dimensions/aspect ratio, and appropriate priority only for likely LCP imagery.
- Subset and self-host fonts through `next/font`; no render-blocking third-party font CSS.
- Lazy-load the editor, animation, analytics extras, and below-fold media.
- Search requests are debounced and abort stale requests.
- Skeletons match final dimensions to prevent layout shift.
- Avoid shipping multiple animation or icon systems.
- Replace Moment.js usage during implementation with `Intl.DateTimeFormat`/`Intl.RelativeTimeFormat` or a small targeted utility unless a verified requirement justifies it.
- Do not render the site footer in auth or writer shells.
- Establish per-route bundle checks after the first implementation phase rather than choosing arbitrary kilobyte limits before measurement.

### 12.3 Validation

- Lighthouse/DevTools for lab regression checks.
- Real-user Web Vitals through production analytics when available.
- Test at least home, article, search, profile/workspace, and editor.
- Test slow 4G plus a mid-tier mobile CPU profile, not desktop Wi-Fi alone.

---

## 13. Analytics and product signals

Track outcomes, not every click. Event names use `object_action` form.

| Event | Important properties |
|---|---|
| `search_submitted` | query length, result count, source |
| `search_result_opened` | result position, source |
| `story_opened` | story, source surface, position |
| `story_saved` / `story_unsaved` | story, source |
| `story_liked` / `story_unliked` | story |
| `writer_followed` / `writer_unfollowed` | writer, source |
| `draft_created` | entry point |
| `draft_saved` | manual/autosave, success/failure |
| `story_published` | immediate/scheduled |
| `notification_opened` | type, read state |

Do not send full search text, article content, email addresses, or other personal data to analytics by default.

---

## 14. Implementation sequence

### Phase 0 — Baseline and protection

- Capture desktop/mobile screenshots of every route and state.
- Record current Lighthouse and bundle baselines.
- Inventory API contracts and interaction tests.
- Confirm ignored/generated files remain outside commits.

### Phase 1 — Foundations

- Introduce semantic tokens, fonts, layout containers, focus treatment, and motion rules.
- Build primitives and Storybook-equivalent development route if Storybook is not added.
- Add shared loading, empty, error, and confirmation patterns.

### Phase 2 — Global shell and discovery

- Header, mobile navigation, footer, search dialog.
- Home, Latest, Most viewed, Search, Writers.
- Post card/row, metadata, author, topics, pagination.

### Phase 3 — Reading and community

- Article template, actions, comments, related content.
- Public profile and follow states.
- Notifications popup/page and saved/following lists.

### Phase 4 — Workspace and settings

- Own profile/workspace architecture.
- Status/category filtering and management rows.
- Account settings forms and feedback states.

### Phase 5 — Writing

- Writer shell, editor canvas, settings drawer, autosave state.
- Edit, preview, publish review, and scheduled publishing flow.

### Phase 6 — Auth, trust, and polish

- Authentication screens, legal, status, sitemap, not-found.
- Cross-route responsive, accessibility, performance, and content QA.

Do not redesign isolated pages out of sequence if their shared foundation has not been implemented. Temporary visual mismatch is acceptable inside the branch; duplicated component systems are not.

---

## 15. Design-to-code workflow

For each page or component:

1. Confirm the user job and primary action.
2. List data dependencies and URL state.
3. Define desktop, tablet, and mobile composition.
4. Define all interaction and async states.
5. Map the design to existing primitives; add a primitive only when it is reusable.
6. Implement semantic HTML before visual styling.
7. Verify keyboard and screen-reader behavior.
8. Verify loading, empty, partial-data, error, and success states.
9. Compare at `360×800`, `768×1024`, `1280×800`, and `1440×900`.
10. Run typecheck, lint/build as supported, and route-specific functional tests.
11. Capture before/after screenshots and note intentional behavior changes.

### PR checklist

- [ ] Uses semantic tokens; no unexplained one-off colors, radii, or shadows.
- [ ] Reuses shared primitives and metadata formatting.
- [ ] Includes visible focus and full keyboard flow.
- [ ] Handles loading, empty, error, success, and disabled states.
- [ ] Preserves/shareable URL state where applicable.
- [ ] Works at all four reference viewports.
- [ ] Reserves image/media dimensions and avoids new layout shift.
- [ ] Does not add generated files, secrets, or unrelated changes.
- [ ] Includes tests proportional to interaction risk.
- [ ] Matches terminology in this SOP.

---

## 16. Definition of done

The redesign is complete when:

- All 21 route surfaces use the same design tokens and appropriate shell.
- No legacy `premium-card`, `glass-panel`, generic gradient, or page-local control system remains.
- Readers can discover, search, open, save, and navigate stories on keyboard and mobile.
- Writers can create, save, preview, publish/schedule, edit, and manage every existing post state with clear feedback.
- Profile, notification, filter, pagination, and search state survive refresh/back navigation where specified.
- Every published story shows date and reading time; views appear consistently where useful.
- Read/unread, selected/unselected, and lifecycle states are distinguishable without color alone.
- WCAG 2.2 AA checks pass for core flows, including visible focus and reflow.
- Representative routes meet the Core Web Vitals targets in production field data or have an explicit measured remediation plan.
- Build/typecheck and relevant automated tests pass.
- Visual QA is signed off at the four reference viewports.
- Generated files and secrets remain absent from the branch.

---

## 17. Decision log

| Decision | Rationale |
|---|---|
| Keep orange as a controlled accent | Preserves identity while allowing content to dominate |
| Use warm off-white and ink neutrals | Distinctive editorial feel with lower glare than pure white/black |
| Use Source Serif 4 + Inter | Clear editorial/UI roles with broad language and variable-font support |
| Retain Lucide icons | Coherent existing library; changing it adds cost without product value |
| Replace floating-card visual language | Improves density, hierarchy, and platform credibility |
| Search opens near viewport top | Matches scanning behavior and leaves room for results/keyboard |
| Rename Favorites to Saved | Clearer intent and consistent contemporary product language |
| Treat own profile as a workspace | Separates private management tasks from public identity |
| Preserve query-parameter state | Supports sharing, refresh, and browser navigation |
| Defer dark mode but prepare tokens | Keeps first release focused without creating a future dead end |

This decision log should be updated when implementation evidence requires a change. A change to the design system must include the affected components and migration plan; one-off exceptions are not permitted.

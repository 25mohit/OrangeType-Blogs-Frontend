# 🎨 OrangeType Blogs — Frontend Application

A high-performance, SEO-optimized Next.js 16 frontend for the OrangeType community blogging platform. Built with the App Router, React Server Components, TypeScript, and Tailwind CSS. Features server-side rendering, ISR caching, real-time client interactions, and a fully branded design system.

---

## 📦 Tech Stack

| Technology | Purpose |
|---|---|
| **Next.js 16** (App Router) | Framework — SSR, ISR, RSC, file-based routing |
| **React 19** | Component model and UI rendering |
| **TypeScript** | Type-safe codebase |
| **Tailwind CSS v3** | Utility-first styling system |
| **Framer Motion** | Smooth animations and page transitions |
| **NextAuth v4** | OAuth and session-based authentication (GitHub, GitLab) |
| **Quill v2** | Rich text editor for blog writing |
| **Lucide React** | Icon set used throughout the UI |
| **Lottie React** | Lottie animations for empty/loading states |
| **Moment.js** | Date formatting utilities |
| **@vercel/analytics** | Production analytics tracking |
| **@tailwindcss/typography** | Beautiful prose styles for blog content rendering |

---

## 📁 Directory Structure

```
frontend/
│
├── app/                             # Next.js App Router — all pages live here
│   ├── page.tsx                     # Home feed — featured posts, top writers, trending
│   ├── layout.tsx                   # Root layout — global providers, header, footer
│   ├── globals.css                  # Global CSS custom properties and base styles
│   │
│   ├── account-settings/
│   │   └── page.tsx                 # Authenticated settings: profile, password, social links, avatar
│   │
│   ├── authors/
│   │   └── page.tsx                 # Author directory — grid of all registered writers
│   │
│   ├── blog/
│   │   └── [slug]/
│   │       └── page.tsx             # Individual blog post reader with SEO metadata
│   │
│   ├── edit/
│   │   └── [slug]/
│   │       └── page.tsx             # Edit an existing blog post (Quill editor, auth required)
│   │
│   ├── forgot-password/
│   │   └── page.tsx                 # Email input form to trigger password reset
│   │
│   ├── latest-posts/
│   │   └── page.tsx                 # All published posts — server-side pagination + category filter
│   │
│   ├── login/
│   │   └── page.tsx                 # Email/password and OAuth login form
│   │
│   ├── most-viewed-posts/
│   │   └── page.tsx                 # Posts sorted by view count
│   │
│   ├── notifications/
│   │   └── page.tsx                 # In-app notification center (likes, comments, follows, favorites)
│   │
│   ├── preview/
│   │   └── [slug]/
│   │       └── page.tsx             # Preview a draft/scheduled post before publishing
│   │
│   ├── privacy-policy/
│   │   └── page.tsx                 # Platform privacy policy (static)
│   │
│   ├── profile/
│   │   └── page.tsx                 # Authenticated user's own profile with tabs: posts, drafts, scheduled, favorites, following
│   │
│   ├── register/
│   │   └── page.tsx                 # New account registration form
│   │
│   ├── reset-password/
│   │   └── page.tsx                 # Token-based password reset form
│   │
│   ├── search/
│   │   └── page.tsx                 # Live search results page
│   │
│   ├── sitemap/
│   │   └── page.tsx                 # Human-readable HTML sitemap: all pages, categories, authors, articles
│   │
│   ├── status/
│   │   └── page.tsx                 # Live system health dashboard — polls /api/health every 30s
│   │
│   ├── terms/
│   │   └── page.tsx                 # Terms of use (static)
│   │
│   ├── u/
│   │   └── [publicId]/
│   │       └── page.tsx             # Public writer profile — shows bio, stats, follow button, paginated posts
│   │
│   ├── write/
│   │   └── page.tsx                 # Create a new blog post (Quill editor, auth required)
│   │
│   ├── rss.xml/
│   │   └── route.ts                 # Dynamic RSS 2.0 XML feed endpoint — proxies /api/blogs/rss
│   │
│   ├── robots.ts                    # Generates robots.txt with crawl rules
│   ├── sitemap.ts                   # Generates machine-readable XML sitemap for search engines
│   │
│   └── api/
│       ├── auth/[...nextauth]/      # NextAuth dynamic handler (session, OAuth callbacks)
│       └── revalidate-content/      # On-demand ISR revalidation webhook endpoint
│
├── components/                      # Reusable UI components
│   │
│   ├── auth-form.tsx                # Unified login + register + social auth form with animated tabs
│   ├── blog-actions.tsx             # Like, favorite, share action buttons on blog posts
│   ├── blog-comments.tsx            # Full threaded comment section with reply support
│   ├── blog-group.tsx               # Grouped post card list component
│   ├── blog-search.tsx              # Debounced search input with live dropdown results
│   ├── hero.tsx                     # Homepage hero banner with animated CTA
│   ├── latest-posts-blogs.tsx       # Client component — category filter + server-side pagination for /latest-posts
│   ├── lottie-player.tsx            # Wrapper for Lottie animation files
│   ├── newsletter.tsx               # Email newsletter signup widget
│   ├── post-card.tsx                # Blog post card with cover image, meta, excerpt
│   ├── profile-favorites.tsx        # Favorited posts tab on /profile
│   ├── profile-following.tsx        # Following list tab on /profile
│   ├── profile-left-side.tsx        # Left sidebar with avatar, bio, stats on /profile
│   ├── profile-scheduled.tsx        # Scheduled posts tab with datetime display
│   ├── profile-tabs.tsx             # Tab switcher for profile sections (posts, drafts, etc.)
│   ├── public-follow-button.tsx     # Animated follow/unfollow button on public profiles
│   ├── public-profile-blogs.tsx     # Client component — category filter + server-side pagination for /u/[publicId]
│   ├── section-heading.tsx          # Reusable section title with eyebrow text and description
│   ├── seo-sr-only-supplements.tsx  # Hidden semantic SEO content for screen readers and crawlers
│   ├── site-footer.tsx              # Global footer with nav links, social icons, legal links (Status, RSS, Sitemap)
│   ├── site-header.tsx              # Global header with navigation, search, auth state, mobile menu
│   ├── top-loader.tsx               # Page transition loading bar
│   ├── top-writers.tsx              # Compact top writers section for homepage sidebar
│   ├── trending-posts.tsx           # Trending/most-viewed post widget
│   └── write-page-client.tsx        # Full client-side blog editor — Quill, cover upload, scheduling, publish
│   │
│   ├── branding/
│   │   └── logo.tsx                 # SVG logo component used in header and footer
│   │
│   └── editor/
│       └── (Quill editor wrappers)  # Rich text editor integration
│
├── lib/                             # Shared utilities and API layer
│   ├── api.ts                       # All fetch functions — wraps every backend API call with caching
│   ├── types.ts                     # TypeScript type definitions for all API response shapes
│   ├── blog-rules.ts                # Blog content validation constants
│   ├── format-date.ts               # Human-readable date formatting (e.g. "3 days ago")
│   ├── post-cover.ts                # Cover image URL helpers (fallbacks, CDN transforms)
│   ├── seo-environment.ts           # Detects if SEO metadata should be active (Vercel production only)
│   ├── seo-metadata.ts              # Generates typed Next.js Metadata objects per page
│   ├── site-config.ts               # Global site constants: name, description, social links, author
│   └── site-url.ts                  # Canonical base URL helper
│
├── providers/                       # React context providers
│   └── (session, theme providers)   # NextAuth SessionProvider wrapper
│
├── scripts/                         # Utility scripts
│   └── (maintenance scripts)        # e.g. data migration helpers
│
├── public/                          # Static files served directly
│   └── (images, icons, animations)
│
├── next.config.ts                   # Next.js configuration (image domains, redirects, etc.)
├── tailwind.config.ts               # Tailwind theme customization (colors, fonts, spacing)
├── tsconfig.json                    # TypeScript compiler options
├── postcss.config.js                # PostCSS plugin config for Tailwind
└── package.json
```

---

## 🗺️ Pages Overview

| Route | Type | Description |
|---|---|---|
| `/` | Static (ISR 5m) | Homepage — hero, featured posts, top writers, trending |
| `/latest-posts` | Static (ISR 5m) | All posts with category filter + pagination (9 per page) |
| `/most-viewed-posts` | Static (ISR 5m) | Posts sorted by view count |
| `/authors` | Static (ISR 10m) | All registered authors directory |
| `/blog/[slug]` | Dynamic (SSR) | Individual post reader |
| `/u/[publicId]` | Dynamic (SSR) | Public writer profile with post pagination |
| `/profile` | Static | Authenticated user dashboard (posts, drafts, scheduled, favorites, following) |
| `/account-settings` | Static | Edit profile: name, bio, avatar, password, social links |
| `/write` | Static | New post editor (Quill, requires auth) |
| `/edit/[slug]` | Dynamic (SSR) | Edit existing post |
| `/preview/[slug]` | Dynamic (SSR) | Preview draft/scheduled post |
| `/search` | Dynamic (SSR) | Live search results |
| `/notifications` | Static | In-app notification center |
| `/login` | Static | Sign in page |
| `/register` | Static | Sign up page |
| `/forgot-password` | Static | Password reset request |
| `/reset-password` | Static | Password reset form |
| `/sitemap` | Static (ISR 5m) | Human-readable HTML sitemap |
| `/status` | Static | Live system health dashboard |
| `/terms` | Static | Terms of service |
| `/privacy-policy` | Static | Privacy policy |
| `/rss.xml` | Dynamic | RSS 2.0 XML feed |
| `/sitemap.xml` | Dynamic | Machine-readable XML sitemap for crawlers |
| `/robots.txt` | Static | Crawl rules for search engines |

---

## 🔑 Key TypeScript Types (`lib/types.ts`)

```typescript
BlogPost        // Full blog post with author, stats, status
Author          // Blog post author (name, publicId, avatar, bio)
UserProfile     // Full authenticated user profile
PublicUser      // Public-facing user data (for author listings)
TopWriter       // Writer with blog count for homepage widget
BlogComment     // Threaded comment with replies array
NotificationItem // In-app notification (follow/like/comment/favorite)
ProfileResponse  // Authenticated profile API response shape
PublicProfileResponse // Public profile API response shape
SocialLinks     // All social platform URLs for a user
Category        // Blog category
```

---

## 🔌 API Layer (`lib/api.ts`)

All communication with the backend is centralized in `lib/api.ts`. Every function:
- Uses `fetch` with Next.js `{ next: { revalidate, tags } }` for ISR caching
- Has typed return values matching `lib/types.ts`
- Fails gracefully with a fallback value (no unhandled promise rejections)

Key functions:

| Function | Description |
|---|---|
| `getPosts()` | All published posts (plain array, no pagination) |
| `getPaginatedPosts(params)` | Paginated posts with category filter |
| `getPublicProfile(publicId, params)` | Public profile + paginated posts |
| `getBlogBySlug(slug)` | Single blog post |
| `getTopWriters()` | Top writers by post count |
| `getAllAuthors()` | All authors for directory page |
| `getUserProfile(token)` | Authenticated user's full profile |
| `updateUserSettings(data, token)` | Update profile settings |
| `toggleLike(slug, token)` | Like/unlike a post |
| `toggleFavorite(slug, token)` | Favorite/unfavorite a post |
| `getComments(slug, page)` | Paginated comments for a post |
| `createComment(slug, data, token)` | Post a comment |
| `getNotifications(token)` | Get all notifications |
| `markNotificationRead(id, token)` | Mark notification as read |
| `toggleFollowUser(publicId, token)` | Follow/unfollow a user |

---

## 🔐 Authentication

Authentication is handled by **NextAuth v4** with:
- **Email + Password**: Credentials provider, JWT strategy
- **GitHub OAuth**: Social login
- **GitLab OAuth**: Social login
- **Session**: JWT-based session stored in cookies

Required environment variables for OAuth:
```
NEXTAUTH_SECRET=...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
GITLAB_CLIENT_ID=...
GITLAB_CLIENT_SECRET=...
```

---

## 🧩 Component Architecture

### Server Components (RSC)
Pages like `/latest-posts`, `/authors`, `/u/[publicId]` fetch data server-side and render HTML before sending to the client — zero loading flicker, excellent SEO.

### Client Components
Interactive components like `latest-posts-blogs.tsx` and `public-profile-blogs.tsx` are marked `"use client"` and handle:
- Category filter selection (triggers new API call)
- Pagination (calls `getPaginatedPosts` or `getPublicProfile` with page/category params)
- Animated transitions with Framer Motion's `AnimatePresence`
- Loading spinner overlay during data fetches

### Pagination Strategy
Pagination is **server-side** — each page/category change triggers a fresh API call to the backend, which queries MongoDB with `skip()` and `limit()`. No local array slicing.

---

## 🎨 Design System

- **Color Palette**: Orange brand (`#f97316`) with slate neutrals
- **Typography**: Display font for headings, system sans-serif for body
- **Spacing**: 8-point grid via Tailwind's default scale
- **Animations**: Spring-physics via Framer Motion (`layoutId` for pill selectors, `AnimatePresence` for page transitions)
- **Cards**: `section-card`, `premium-card`, `static-card` utility classes defined in `globals.css`
- **Page Shell**: `.page-shell` class for consistent max-width and horizontal padding

---

## 📡 RSS Feed

Accessible at `/rss.xml`. This Next.js route handler proxies the backend's `GET /api/blogs/rss` endpoint which generates valid **RSS 2.0** XML with:
- Channel metadata (title, link, description, language)
- Up to 50 most recent published posts
- Each item includes: title, link, GUID, pubDate, description (excerpt), author
- XML-escaped content to prevent malformed output

Cached for 10 minutes (`Cache-Control: public, s-maxage=600`).

---

## 🔍 SEO

- **Metadata**: Per-page typed `Metadata` objects via `lib/seo-metadata.ts`
- **Open Graph**: Title, description, image per page
- **XML Sitemap**: Auto-generated at `/sitemap.xml` via `app/sitemap.ts` — includes all published post URLs
- **robots.txt**: Auto-generated at `/robots.txt`
- **Screen Reader Supplements**: `seo-sr-only-supplements.tsx` adds semantic hidden content for crawlers
- **Environment Control**: SEO metadata is enabled only on Vercel production (`NEXT_PUBLIC_SITE_URL`) by default — can be overridden with env flags

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- Backend API running (see `/backend/README.md`)

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# → Fill in your API URL, NextAuth secret, and OAuth credentials

# 3. Start development server
npm run dev
# → App available at http://localhost:3000

# 4. Build for production
npm run build

# 5. Start production server
npm start
```

### Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SITE_URL=https://blogs.orangetype.in
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=replace-with-a-long-random-secret
GITHUB_CLIENT_ID=replace-with-github-client-id
GITHUB_CLIENT_SECRET=replace-with-github-client-secret
GITLAB_CLIENT_ID=replace-with-gitlab-client-id
GITLAB_CLIENT_SECRET=replace-with-gitlab-client-secret
```

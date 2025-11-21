# Design Guidelines: TikTok & Douyin Video Downloader

## Design Approach
**Reference-Based Approach** drawing from modern utility tools like Notion, Linear, and Vercel's minimalist efficiency. Focus on trustworthiness, speed, and clarity.

**Key Principles:**
- Efficiency-first: Minimize steps between landing and downloading
- Trust-building: Professional appearance to encourage link submission
- Data clarity: Clean tables and metrics in admin sections

---

## Typography

**Font Family:** Inter via Google Fonts CDN
- Primary: Inter (400, 500, 600 weights)

**Hierarchy:**
- Hero/Main CTA: text-5xl md:text-6xl, font-semibold
- Section Headers: text-3xl md:text-4xl, font-semibold
- Subsection Headers: text-xl md:text-2xl, font-medium
- Body Text: text-base, font-normal
- Small Text/Labels: text-sm, font-medium
- Tiny Text/Captions: text-xs

---

## Layout System

**Spacing Units:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24 for consistent rhythm
- Component padding: p-4, p-6, p-8
- Section spacing: py-12, py-16, py-20
- Element gaps: gap-4, gap-6, gap-8

**Container Strategy:**
- Main content: max-w-4xl mx-auto (landing/download pages)
- Admin dashboard: max-w-7xl mx-auto (wider for tables)
- Forms: max-w-2xl mx-auto

---

## Component Library

### Navigation
- Minimal top bar with logo left, "Admin" link right
- Height: h-16
- Sticky positioning on scroll
- Transparent background with blur effect (backdrop-blur-md)

### Landing Page (Main Downloader)

**Hero Section:**
- Centered layout, py-20 md:py-32
- Large heading explaining service ("Download TikTok & Douyin Videos")
- Subheading: "Paste any text containing a video link - we'll extract and download it in HD quality"
- No background image - clean, minimal approach

**Input Section (Primary Focus):**
- Large textarea (h-32) with placeholder: "Paste anything... 'check this out https://tiktok.com/@user/video/123'"
- Rounded corners (rounded-xl)
- Prominent "Extract & Download" button below (w-full md:w-auto px-12 py-4)
- Helper text below: "Supports TikTok and Douyin URLs"

**Features Grid:**
- 3 columns (grid-cols-1 md:grid-cols-3)
- Each feature card: icon (Heroicons), title, short description
- Features: "Smart URL Detection", "HD Quality", "No Duplicates"
- Cards with subtle borders (border rounded-lg p-6)

**How It Works:**
- 3-step process displayed horizontally (grid-cols-1 md:grid-cols-3)
- Step numbers in circles, brief explanation
- Steps: "1. Paste Text → 2. We Extract URL → 3. Download HD Video"

### Download Results Page

**Status Card:**
- Centered card (max-w-2xl) showing extraction results
- If successful: Video thumbnail placeholder, title, quality badge, download button
- If duplicate: Warning message with icon, previous download timestamp
- If failed: Error message with suggestion to try different URL

**Activity Log (User's Recent):**
- Simple table showing last 5 downloads from user's IP
- Columns: Time, Video ID, Quality, Status
- Collapsed by default, expandable

### Admin Dashboard

**Stats Overview:**
- 4-column grid (grid-cols-1 md:grid-cols-4)
- Metric cards: Total Downloads, Unique Users, Today's Downloads, Success Rate
- Large numbers (text-4xl) with labels below

**Charts Section:**
- 2-column layout (md:grid-cols-2)
- Downloads over time (line chart placeholder)
- Top IPs (bar chart placeholder)

**Data Tables:**
- Full-width responsive tables
- Downloads table: columns for Timestamp, IP, User Agent, URL, Video ID, Quality, Status
- Sortable headers
- Pagination controls below
- Search/filter bar above tables
- Alternating row backgrounds for readability
- Sticky header on scroll

**Filters:**
- Date range picker, status filter (success/failed/duplicate), quality filter
- Horizontal layout above tables

---

## Form Elements

**Input Fields:**
- Rounded corners (rounded-lg)
- Border styling with focus states
- Padding: px-4 py-3
- Clear labels above (text-sm font-medium mb-2)

**Buttons:**
- Primary: Large, rounded (rounded-lg), bold text
- Secondary: Outlined variant
- Sizes: Regular (px-6 py-3), Large (px-8 py-4)
- Use Heroicons for icons in buttons

**Status Badges:**
- Rounded pill shape (rounded-full px-3 py-1)
- Small text (text-xs font-medium)
- Different variants: Success, Error, Warning, Info

---

## Icons
**Library:** Heroicons via CDN
- Use outline style for most UI elements
- Solid style for badges and emphasis
- Size: w-5 h-5 for inline, w-8 h-8 for feature icons

---

## Responsive Behavior

**Breakpoints:**
- Mobile-first approach
- Tables: Horizontal scroll on mobile, full display on md+
- Grids: Single column mobile, multi-column md+
- Admin sidebar: Hidden on mobile (hamburger menu), visible on lg+

---

## Images
**No hero images.** This utility tool uses a clean, typography-first approach for maximum loading speed and clarity. Focus remains on the input field and functionality.

---

## Animations
**Minimal and functional only:**
- Smooth transitions on button hover (transition-all duration-200)
- Fade-in for status messages
- No decorative animations - keep it fast and focused
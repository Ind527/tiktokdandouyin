# TikTok & Douyin Video Downloader

## Overview

A web application for downloading TikTok and Douyin videos in HD quality. The system features intelligent URL extraction from freeform text, anti-duplicate detection, and comprehensive activity logging. Built with a modern React frontend and Express backend, the application provides both a user-facing download interface and an administrative dashboard for monitoring system usage and analytics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool and development server.

**UI Component System**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling. The design follows a "New York" style variant with a neutral color scheme and Inter font family.

**State Management**: TanStack Query (React Query) for server state management, with client-side form state handled locally via React hooks.

**Routing**: Wouter for lightweight client-side routing with two main routes:
- `/` - Main download interface for end users
- `/admin` - Administrative dashboard for monitoring and analytics

**Design Philosophy**: Minimalist, efficiency-first approach inspired by tools like Notion, Linear, and Vercel. Focus on reducing friction between landing and downloading, with professional appearance to build trust.

### Backend Architecture

**Runtime & Framework**: Node.js with Express.js, using ES modules (`"type": "module"`).

**Development vs Production**: Separate entry points for development (`index-dev.ts`) and production (`index-prod.ts`). Development mode integrates Vite middleware for HMR and SSR, while production serves pre-built static assets.

**API Design**: RESTful endpoints for URL extraction, video download, and admin statistics:
- `POST /api/extract` - Extracts valid video URLs from freeform text using regex
- `POST /api/download` - Handles video download requests with duplicate detection
- `GET /api/admin/*` - Various admin endpoints for statistics and logs

**URL Extraction Logic**: Regex-based pattern matching supporting:
- TikTok: `https?://(www\.)?(tiktok\.com|vm\.tiktok\.com)/[^\s]+`
- Douyin: `https?://(www\.)?(douyin\.com|v\.douyin\.com)/[^\s]+`

**Anti-Duplicate System**: Video IDs are extracted from URLs and hashed (MD5) to create unique identifiers. Each download is checked against the database before processing to prevent duplicate downloads.

### Data Storage

**ORM**: Drizzle ORM for type-safe database operations with automatic schema inference.

**Database**: PostgreSQL (via Neon serverless) with WebSocket connections for optimal performance.

**Schema Design**: Two primary tables:

1. **downloads**: Stores video download records with fields for video ID (unique), URL, quality, status, and timestamp
2. **activityLogs**: Comprehensive logging of all user interactions including IP address, user agent, input text, extracted URL, status, video ID, quality, error messages, and timestamp

**Migration Strategy**: Uses drizzle-kit for schema migrations with the `db:push` command for applying changes.

### Authentication & Authorization

Currently no authentication system implemented. Admin dashboard is publicly accessible - this represents a security consideration for production deployments.

### Logging & Analytics

**Activity Tracking**: Every user interaction is logged to the database including:
- Client IP address (extracted from `x-forwarded-for` header or socket)
- User agent string
- Raw input text
- Extracted URL after regex processing
- Download status (success, duplicate, failed, no_url)
- Video quality selected
- Error messages for failed attempts

**Statistics Endpoints**: Aggregated analytics available via admin API:
- Total downloads count
- Unique user count (by IP)
- Downloads today
- Success rate percentage
- Top IP addresses by download volume

**Request Logging**: Custom middleware logs all API requests with path, duration, and response status to the console with formatted timestamps.

### Video Download Strategy

Videos are **streamed directly** from source to the user rather than stored on the server. Only metadata is persisted to the database, minimizing storage requirements and improving download speed.

The system is designed to fetch the highest quality available (HD/Full HD) without watermarks when possible, but does not bypass DRM or digital protections.

## External Dependencies

### Third-Party Services

**Neon Database**: Serverless PostgreSQL hosting with WebSocket support for database connections.

### UI Libraries

- **Radix UI**: Comprehensive collection of unstyled, accessible component primitives (accordion, dialog, dropdown, select, toast, etc.)
- **shadcn/ui**: Pre-styled components built on Radix UI following design system conventions
- **Tailwind CSS**: Utility-first CSS framework with custom configuration for theme colors and spacing
- **Lucide React**: Icon library for UI elements

### Development Tools

**Vite**: Build tool and dev server with HMR, SSR support in development
**Replit Plugins**: 
- `@replit/vite-plugin-runtime-error-modal` - Enhanced error display
- `@replit/vite-plugin-cartographer` - Development tooling
- `@replit/vite-plugin-dev-banner` - Development mode indicator

### Data & Validation

- **Zod**: TypeScript-first schema validation for API inputs and database operations
- **Drizzle Zod**: Integration layer between Drizzle ORM and Zod schemas
- **React Hook Form**: Form state management with `@hookform/resolvers` for Zod integration

### Utilities

- **TanStack Query**: Server state management and caching for React
- **class-variance-authority**: Utility for managing component variant styles
- **clsx** & **tailwind-merge**: Conditional className composition
- **date-fns**: Date manipulation and formatting
- **nanoid**: Unique ID generation for cache busting and session identifiers

### Session Management

**connect-pg-simple**: PostgreSQL session store for Express sessions (dependency present but session implementation not visible in provided code).
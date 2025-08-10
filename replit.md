# LinkedIn Pro - AI-Powered Automation Dashboard

## Overview

LinkedIn Pro is an AI-powered automation dashboard designed to streamline LinkedIn content creation and engagement. The application provides intelligent tools for analyzing LinkedIn posts, generating contextual comments, creating optimized posts, and tracking trending hashtags. Built with a modern full-stack architecture, it combines React frontend with Express.js backend and integrates OpenAI's GPT-4o model for content generation and analysis.

The platform serves digital marketing professionals and social media managers who need to maintain an active, engaging LinkedIn presence while automating repetitive tasks like comment generation and hashtag research.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and developer experience
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, accessible UI components
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful endpoints with structured error handling and request logging
- **Development**: Hot module replacement and automatic server restart during development

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Database**: PostgreSQL (configured via DATABASE_URL environment variable)
- **Schema**: Centralized schema definitions in shared directory for type consistency
- **Migrations**: Drizzle Kit for database schema migrations and management
- **Storage Pattern**: Repository pattern with in-memory fallback for development

### Authentication & Sessions
- **Session Management**: PostgreSQL-backed sessions using connect-pg-simple
- **User Model**: Simple username/password authentication with user profiles

### AI Integration
- **Provider**: OpenAI GPT-4o model for content analysis and generation
- **Use Cases**: 
  - LinkedIn post sentiment and topic analysis
  - Contextual comment generation with engagement scoring
  - Post creation with customizable parameters (tone, length, niche)
  - Hashtag trend analysis and recommendations

### Content Processing
- **Web Scraping**: LinkedIn post content extraction (placeholder implementation)
- **Content Analysis**: AI-powered topic extraction, sentiment analysis, and tone detection
- **Hashtag Intelligence**: Trending hashtag tracking with category classification and trend scoring

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form with Zod validation
- **UI Framework**: Radix UI primitives with shadcn/ui components for accessible design system
- **Styling**: Tailwind CSS with PostCSS for utility-first styling approach

### Backend Dependencies
- **Server Framework**: Express.js with TypeScript support via tsx runtime
- **Database**: Drizzle ORM with @neondatabase/serverless for PostgreSQL connectivity
- **Session Storage**: connect-pg-simple for PostgreSQL-backed session management

### AI & External Services
- **OpenAI Integration**: OpenAI JavaScript SDK for GPT-4o model access
- **Content Processing**: Placeholder web scraping capabilities (production would require Puppeteer or similar)

### Development Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Development Experience**: ESBuild for server compilation, Replit-specific development plugins
- **Type Safety**: Comprehensive TypeScript configuration with path mapping for clean imports

### Third-party UI Libraries
- **Icons**: Lucide React for consistent iconography
- **Date Handling**: date-fns for date formatting and manipulation
- **Carousel**: Embla Carousel React for interactive content displays
- **Utilities**: clsx and tailwind-merge for dynamic class name management

The architecture emphasizes type safety, developer experience, and scalable AI integration while maintaining a clean separation between client and server concerns.
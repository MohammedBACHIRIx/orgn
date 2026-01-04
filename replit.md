# SiteIntel

## Overview

SiteIntel is a web application for managing and enriching website data. Users can upload CSV files containing URLs, and the system automatically scrapes, analyzes, and categorizes each site using AI. The application features a data dashboard for viewing enriched site information and an AI-powered chat assistant for querying the data.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management with optimistic updates
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming (light/dark mode support)
- **Animations**: Framer Motion for smooth transitions
- **Data Tables**: TanStack Table for the main site data dashboard

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Build System**: Vite for frontend bundling, esbuild for server bundling
- **Development**: tsx for running TypeScript directly in development
- **API Design**: REST API with typed routes defined in `shared/routes.ts` using Zod schemas

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` for main entities, `shared/models/chat.ts` for chat-related tables
- **Migrations**: Drizzle Kit for schema management (`npm run db:push`)

### Key Data Models
- **Sites**: Stores website URLs, scraped metadata, AI-generated categories, status tracking
- **Conversations/Messages**: Chat history with AI assistant

### AI Integration
- **Provider**: OpenAI API (via Replit AI Integrations)
- **Use Cases**: 
  - Site categorization and description generation during scraping
  - Chat assistant for querying site data
  - Image generation capabilities

### Core Features
1. **CSV Upload & Batch Processing**: Upload CSV files with URLs, processed in batches with rate limiting and retries
2. **Web Scraping**: Cheerio-based scraper extracts metadata, favicons, and social links
3. **AI Enrichment**: GPT classifies sites into categories and generates descriptions
4. **Real-time Updates**: Polling mechanism updates UI when processing completes
5. **Sidebar Chat**: AI assistant with conversation history stored in database

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database operations with schema inference

### AI Services
- **OpenAI API**: Used for chat completions and image generation
  - Environment variables: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`
  - Models: gpt-5.1 for text, gpt-image-1 for images

### External Libraries
- **Axios**: HTTP client for web scraping
- **Cheerio**: HTML parsing for metadata extraction
- **csv-parse**: CSV file parsing for batch uploads
- **p-limit/p-retry**: Rate limiting and retry logic for batch AI operations
- **Multer**: File upload handling for CSV imports

### Development Tools
- **Replit Vite Plugins**: Runtime error overlay, cartographer, dev banner for Replit environment
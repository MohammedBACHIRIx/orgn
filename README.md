# SiteIntel - Site Intelligence Dashboard

A web application for managing and analyzing websites with AI-powered insights.

## Features

- Upload CSV files containing website URLs
- AI-powered website categorization and enrichment
- Dashboard for managing and viewing website data
- AI chat assistant for querying website information
- Responsive design with mobile support

## Setup

1. Clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and fill in your environment variables:
   - `DATABASE_URL` - Your PostgreSQL database connection string
   - `AI_INTEGRATIONS_OPENAI_API_KEY` - Your OpenAI API key
   - `AI_INTEGRATIONS_OPENAI_BASE_URL` - OpenAI API base URL (optional)
4. Run database migrations: `npm run db:push`
5. Start the development server: `npm run dev`

## Environment Variables

The application requires the following environment variables:

- `DATABASE_URL` - PostgreSQL database connection string
- `AI_INTEGRATIONS_OPENAI_API_KEY` - OpenAI API key for AI features
- `AI_INTEGRATIONS_OPENAI_BASE_URL` - Custom OpenAI API base URL (optional)
- `PORT` - Port to run the server on (default: 5000)
- `NODE_ENV` - Environment mode (development/production)

## Development

- Run in development mode: `npm run dev`
- Build for production: `npm run build`
- Run type checking: `npm run check`
- Push database schema: `npm run db:push`

## Deployment

### Heroku Deployment

This application is configured for Heroku deployment:

1. Create a new Heroku app
2. Add the PostgreSQL addon: `heroku addons:create heroku-postgresql:hobby-dev`
3. Set environment variables:
   - `heroku config:set AI_INTEGRATIONS_OPENAI_API_KEY=your_openai_api_key`
   - `heroku config:set AI_INTEGRATIONS_OPENAI_BASE_URL=https://api.openai.com/v1` (optional)
4. Deploy: `git push heroku main`

The application will automatically run the build process on deployment thanks to the `postinstall` script.

## Architecture

- Frontend: React with TypeScript and Tailwind CSS
- Backend: Express.js with TypeScript
- Database: PostgreSQL with Drizzle ORM
- UI Components: Radix UI primitives
- State Management: TanStack Query
- Build Tool: Vite

## API Endpoints

- `GET /api/sites` - Get all sites
- `GET /api/sites/:id` - Get a specific site
- `POST /api/sites` - Create a new site
- `DELETE /api/sites/:id` - Delete a site
- `POST /api/upload` - Upload CSV file with websites
- `POST /api/chat` - Send message to AI assistant
- `GET /api/chat` - Get chat history

## Key Fixes Applied

1. Fixed Windows compatibility for environment variables using `cross-env`
2. Corrected OpenAI model names from non-existent `gpt-5.1` to `gpt-3.5-turbo`
3. Improved error handling in server middleware
4. Added proper environment variable documentation

## Technologies Used

- TypeScript
- React
- Express.js
- PostgreSQL
- Drizzle ORM
- OpenAI API
- Tailwind CSS
- Radix UI
- TanStack Query
- Vite
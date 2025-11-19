# Plano de Ação TV Digital

## Overview

This is a full-stack web application for managing TV digital installation projects in Brazil. The system provides a comprehensive dashboard for tracking project progress, managing equipment, personnel, and schedules across different municipalities. It's built with a modern React frontend and Express.js backend, using PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application follows a monorepo structure with clear separation between client and server code:

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Framework**: Shadcn/ui components with Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Build Tool**: esbuild for production bundling
- **Development**: tsx for TypeScript execution

## Key Components

### Database Schema
The application centers around a `projects` table with comprehensive project tracking:
- Basic project info (name, municipality, channel, dates, status)
- Equipment tracking (transmitters, antennas, cables, filters)
- Personnel management (managers, technicians, installation teams)
- Project status with automatic overdue detection

### API Structure
RESTful API with the following endpoints:
- `GET /api/projects` - List all projects
- `GET /api/projects/:id` - Get single project
- `POST /api/projects` - Create new project
- `PUT /api/projects/:id` - Update project (implied)
- `DELETE /api/projects/:id` - Delete project (implied)
- `GET /api/projects/stats` - Project statistics

### Storage Layer
Implements an abstraction layer with `IStorage` interface:
- `DatabaseStorage` class with PostgreSQL persistence via Drizzle ORM
- Automatic project naming with municipality prefixes
- Transactional data operations with proper error handling

### UI Components
- **Dashboard**: Main interface with project listing, filtering, and statistics
- **ProjectModal**: Form for creating/editing projects with validation
- **StatusBadge**: Dynamic status display with overdue detection
- **Excel Export**: XLSX export functionality for project data

## Data Flow

1. **Client Requests**: React components use TanStack Query for data fetching
2. **API Layer**: Express routes handle HTTP requests and responses
3. **Storage Layer**: DatabaseStorage implements data persistence with PostgreSQL
4. **Database**: Drizzle ORM handles PostgreSQL operations with proper typing
5. **Response**: JSON responses sent back to client with error handling

The application uses optimistic updates and automatic cache invalidation for a responsive user experience.

## Recent Changes

**November 19, 2025**: Added print functionality and fixed photo system and filters
- Created dedicated print page (/print) with customizable field selection
- Users can select up to 18 different fields to include in printouts (municipality, channel, status, observations, equipment details, etc.)
- Print page includes landscape orientation, automatic pagination, and proper headers/footers
- Added "Imprimir" button to dashboard header for easy access
- Fixed photo upload/delete system with better cache invalidation
- Implemented automatic cleanup of orphaned photo records when files are missing
- Enhanced photo serving with proper MIME types and cache headers for mobile compatibility
- Improved delete operations to remove both database records and physical files
- Fixed "Atrasado" (delayed) status filter to properly show projects that are overdue based on end date

**January 21, 2025**: Implemented login system and responsive design
- Added secure login system with modal interface and session management (2-hour duration)
- Integrated authentication controls with form editing permissions (default password: "admin123")
- Made entire application fully responsive for mobile, tablet, and desktop screens
- Created mobile-optimized card layout for project listings (hidden table on small screens)
- Responsive header with collapsible buttons and mobile session indicators
- All components now adapt to different screen sizes with proper spacing and typography

**January 20, 2025**: Successfully integrated PostgreSQL database
- Replaced in-memory storage with persistent PostgreSQL database
- Updated `DatabaseStorage` class to use Drizzle ORM operations
- Migrated schema to database using `npm run db:push`
- All data is now persisted between application restarts
- Changed system name from "Sistema de Gestão TVCA" to "Plano de Ação TV Digital"

## External Dependencies

### Database
- **Neon Database**: Serverless PostgreSQL provider
- **Connection**: Uses DATABASE_URL environment variable
- **Migrations**: Drizzle Kit handles schema migrations

### UI Libraries
- **Radix UI**: Accessible component primitives
- **Lucide React**: Icon library
- **Tailwind CSS**: Utility-first styling
- **Date-fns**: Date manipulation utilities

### Development Tools
- **Replit Integration**: Custom plugins for development environment
- **TypeScript**: Full type safety across the stack
- **ESLint/Prettier**: Code quality and formatting (implied)

## Deployment Strategy

### Development
- **Hot Reload**: Vite development server with HMR
- **API Development**: Express server with request logging
- **Database**: Direct connection to Neon Database

### Production Build
1. **Frontend**: Vite builds optimized static assets to `dist/public`
2. **Backend**: esbuild bundles server code to `dist/index.js`
3. **Deployment**: Single Node.js process serves both API and static files
4. **Database**: Production PostgreSQL instance via connection string

### Environment Configuration
- `NODE_ENV`: Controls development vs production behavior
- `DATABASE_URL`: PostgreSQL connection string (required)
- `REPL_ID`: Replit-specific environment detection

The architecture supports easy scaling by separating concerns and using industry-standard tools for each layer.
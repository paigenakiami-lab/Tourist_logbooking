# Tourist Log Book Application

## Overview

This is a full-stack web application designed for managing tourist check-ins and registrations. The system provides a simple interface for tourists to sign into a log book and an admin panel for viewing and managing tourist data. Built as a modern web application with React frontend and Express backend, it features real-time data management, form validation, administrative controls, control number generation, and PDF export functionality.

## User Preferences

Preferred communication style: Simple, everyday language.
Design preference: Green and red color scheme throughout the application.
Phone input preference: Easy-to-type formatting with automatic number formatting.
Export preference: PDF format for easy printing instead of JSON.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **UI Library**: Shadcn/ui components built on Radix UI primitives for consistent, accessible design
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for robust form management

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the full stack
- **API Design**: RESTful API endpoints for CRUD operations on tourist data
- **Validation**: Zod schemas for runtime type checking and API validation
- **Development**: Vite for fast development builds and hot module replacement

### Data Storage Solutions
- **Database**: PostgreSQL configured through Drizzle ORM
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Connection**: Neon Database serverless PostgreSQL for cloud-based data storage
- **Session Storage**: Connect-pg-simple for PostgreSQL-backed session management
- **Fallback**: In-memory storage implementation for development/testing scenarios

### Authentication and Authorization
- **Admin Access**: Simple password-based authentication for administrative functions
- **Session Management**: Server-side sessions with PostgreSQL storage
- **Public Access**: Open tourist registration without authentication requirements
- **Security**: Form validation and sanitization to prevent malicious input

### External Dependencies
- **Database Provider**: Neon Database (@neondatabase/serverless) for managed PostgreSQL
- **UI Components**: Extensive Radix UI component library for accessible interface elements
- **Development Tools**: Replit-specific plugins for development environment integration
- **Build Tools**: Vite for frontend bundling, esbuild for backend compilation
- **Validation**: Zod for runtime type checking and schema validation
- **Date Handling**: date-fns for date manipulation and formatting utilities

### Key Architectural Decisions

**Monorepo Structure**: The application uses a shared schema approach with TypeScript path mapping, allowing both frontend and backend to share type definitions and validation schemas. This reduces code duplication and ensures type consistency.

**Component Architecture**: The frontend leverages a component-based architecture with reusable UI components from Shadcn/ui, providing consistent styling and behavior across the application.

**Database Strategy**: Currently uses in-memory storage with Drizzle ORM schema definitions. Includes complete MongoDB Atlas migration guide for production scalability.

**State Management**: TanStack Query handles all server state, providing automatic caching, background refetching, and optimistic updates without the complexity of global state management.

**Development Experience**: The setup prioritizes developer experience with TypeScript throughout the stack, fast hot reloading via Vite, and comprehensive type checking at build time.

**Control Number System**: Automatic generation of unique control numbers for each tourist entry using format "TL{YY}{MM}{DD}-{0000}" for easy identification and tracking.

**PDF Export Functionality**: Integrated jsPDF library for generating printable PDF reports with visitor statistics and complete tourist data tables.

### Recent Changes (January 2025)

**Color Scheme Update**: Implemented green and red color scheme throughout the application:
- Primary actions and success states: Green (#22c55e, #16a34a, #15803d)
- Secondary/warning states: Red (#ef4444, #dc2626, #b91c1c) 
- Background and neutral elements: Green-tinted variants

**Phone Input Enhancement**: Created custom PhoneInput component with automatic formatting:
- Removes non-numeric characters automatically
- Formats as XXX-XXX-XXXX or +X XXX-XXX-XXXX for 11-digit numbers
- Improved user experience with real-time formatting

**Control Number System**: Added automatic control number generation:
- Format: TL{YY}{MM}{DD}-{0000} (e.g., TL250105-0001)
- Unique identifier for each tourist entry
- Searchable and sortable in admin panel
- Included in PDF exports and detail views

**PDF Export Feature**: Replaced JSON export with comprehensive PDF reports:
- Professional formatted reports with header and statistics
- Complete tourist data with control numbers, names, contacts, and timestamps
- Automatic pagination for large datasets
- Date-stamped filenames for organization

**Database Schema Enhancement**: Updated tourist schema to include:
- controlNumber field with unique constraint
- Enhanced search functionality across all fields
- Improved validation for phone numbers (length-based instead of regex)

**Admin Panel Improvements**: Enhanced admin dashboard with:
- Control number column in data tables
- Updated search to include control numbers
- Green/red color-coded statistics cards
- Improved visual hierarchy with new color scheme

**Migration Documentation**: Created comprehensive MongoDB Atlas migration guide including:
- Step-by-step setup instructions
- Complete code examples for MongoDB integration
- Production deployment considerations
- Data migration strategies
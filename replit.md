# AI Trading Dashboard - MCP Server

## Overview

This is a real-time AI trading dashboard built as a Model Context Protocol (MCP) server. The application provides a comprehensive trading interface with live market data, AI agent monitoring, and portfolio tracking. It streams high-frequency market updates and enables simulated trading operations through a modern web interface.

The system combines real-time data streaming with AI-driven trading insights, featuring a cyberpunk-themed dashboard that displays market metrics, portfolio performance, and AI agent activities. It's designed to handle over 10,000 market updates per minute while providing low-latency user interactions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React with TypeScript**: Modern component-based architecture using functional components and hooks
- **Vite Build System**: Fast development server with hot module replacement for optimal developer experience
- **shadcn/ui Components**: Comprehensive UI component library built on Radix UI primitives with Tailwind CSS styling
- **TanStack Query**: Robust data fetching and caching solution for API state management with automatic background refetching
- **Wouter Router**: Lightweight client-side routing solution for single-page application navigation
- **WebSocket Integration**: Real-time bidirectional communication for live market data updates and system metrics

### Backend Architecture
- **Express.js Server**: RESTful API server with middleware support for request logging and error handling
- **TypeScript**: Type-safe server implementation with shared type definitions between frontend and backend
- **In-Memory Storage**: Fast data access using Map-based storage implementation with full CRUD operations
- **WebSocket Server**: Real-time data broadcasting using native WebSocket implementation for market updates
- **Service Layer Pattern**: Modular architecture with separate services for external API integration and WebSocket management

### Data Management
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect configuration
- **PostgreSQL Schema**: Comprehensive database schema supporting users, AI agents, market data, portfolio metrics, and system metrics
- **Shared Type Definitions**: Common TypeScript interfaces shared between client and server for data consistency
- **Real-time Data Flow**: WebSocket-based live updates with fallback HTTP polling for reliability

### Styling and UI Framework
- **Tailwind CSS**: Utility-first CSS framework with custom cyberpunk theme variables and responsive design
- **CSS Custom Properties**: Dynamic theming system with dark mode support and cyberpunk color scheme
- **Component Variants**: Class variance authority for consistent component styling patterns
- **Responsive Design**: Mobile-first approach with adaptive layouts for various screen sizes

### External Service Integration
- **Alpha Vantage API**: Real-time and historical market data provider for stocks, forex, and cryptocurrency
- **Error Handling**: Comprehensive error boundaries and API error handling with user-friendly messaging
- **Rate Limiting**: Built-in handling for API rate limits with fallback data strategies

### Development and Build Tools
- **ESBuild**: Fast bundling for production builds with tree shaking and code splitting
- **PostCSS**: CSS processing pipeline with Tailwind CSS and Autoprefixer plugins
- **TypeScript Configuration**: Strict type checking with path mapping for clean imports
- **Development Server**: Integrated Vite development server with Express API proxy

## External Dependencies

### Core Runtime Dependencies
- **React Ecosystem**: React 18+ with DOM rendering, hooks, and development tools
- **UI Component Libraries**: Radix UI primitives for accessible, unstyled components
- **Data Fetching**: TanStack React Query for server state management and caching
- **Form Handling**: React Hook Form with Zod validation and resolvers
- **Database**: Drizzle ORM with PostgreSQL adapter and Neon serverless driver

### Market Data Services
- **Alpha Vantage API**: Primary market data provider requiring API key configuration
- **WebSocket Protocol**: Native WebSocket implementation for real-time data streaming
- **Session Management**: PostgreSQL session store for user session persistence

### Development and Build Tools
- **Vite**: Frontend build tool with React plugin and development server
- **ESBuild**: Production bundling with module resolution and code optimization
- **Tailwind CSS**: Utility CSS framework with PostCSS integration
- **TypeScript**: Type system with strict configuration and shared type definitions

### Styling and Animation
- **Lucide React**: Icon library with comprehensive icon set for UI elements
- **Class Variance Authority**: Type-safe variant handling for component styling
- **Embla Carousel**: Touch-friendly carousel component for data visualization
- **Date-fns**: Date manipulation and formatting utility library
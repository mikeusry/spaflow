# SpaFlow - Dynamic Sales & Analytics Dashboard

## Overview
SpaFlow is a modern, real-time dashboard application that provides comprehensive sales analytics, inventory management, and business intelligence for spa and retail businesses. Built to work with data synced from RB Systems (Point of Sale) MSSQL database via Supabase.

## Tech Stack
- **Frontend Framework**: Next.js 15 with TypeScript
- **Styling**: Tailwind CSS + Flowbite Components
- **Database**: Supabase (PostgreSQL)
- **Hosting**: Railway (planned)
- **Build Tool**: Turbopack
- **Package Manager**: npm

## Current Features (Phase 1)
- Real-time sales dashboard
- Sales analytics visualization
- Inventory tracking
- Customer metrics
- Order management
- Responsive design with dark/light mode support

## Planned Features (Phase 2)
- HubSpot CRM integration
- Google Ads performance tracking
- Meta Ads analytics
- Google Analytics integration
- Advanced reporting and export capabilities

## Data Flow
1. RB Systems (MSSQL) → Separate sync service → Supabase
2. Data updates every 15 minutes
3. Dashboard displays real-time information from Supabase

## Setup Instructions

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### Installation
1. Clone the repository
```bash
git clone https://github.com/mikeusry/spaflow.git
cd spaflow
```

2. Install dependencies
```bash
npm install
```

3. Configure environment variables
```bash
cp .env.local.example .env.local
```
Update the following variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. Run the development server
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure
```
src/
├── app/                 # Next.js App Router
├── components/          # Reusable React components
├── lib/                 # Utility functions and configurations
│   └── supabase.ts     # Supabase client configuration
├── hooks/              # Custom React hooks
└── types/              # TypeScript type definitions
```

## Development Guidelines
- Use TypeScript for all new code
- Follow existing component patterns with Flowbite
- Implement responsive design principles
- Use Supabase for all data operations
- Follow conventional commit messages

## Deployment
The application is configured for deployment on Railway with automatic deployments from the main branch.

## Contributing
1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License
Private - All rights reserved
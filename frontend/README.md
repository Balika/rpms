# RPMS Frontend

Road Project Monitoring System - Frontend Application

## Tech Stack

- **Next.js 15+** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **TanStack React Query** - Data fetching and caching
- **Zustand** - State management
- **Zod** - Schema validation
- **i18next** - Internationalization

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/              # Next.js app directory
├── components/       # React components
│   └── ui/          # Reusable UI components
├── lib/              # Utility libraries
│   └── api/         # API client and functions
├── hooks/            # Custom React hooks
├── store/            # Zustand stores
├── types/            # TypeScript type definitions
└── i18n/             # Internationalization config
```

## Environment Variables

Create a `.env.local` file:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```


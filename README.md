# Atrium - Travel like a curator

A curated travel discovery platform that helps users find places tailored to their unique style and preferences.

## Features

- **Personalized Travel Form** - Multi-step form capturing travel style, preferences, and destination
- **Smart Recommendations** - Persona-based scoring system with curated places
- **Favorites System** - Save and manage favorite recommendations with localStorage persistence
- **Admin Dashboard** - View form submissions (development utility)
- **Responsive Design** - Beautiful, production-ready interface with Tailwind CSS

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS with custom design system
- **Database**: Supabase (optional - app works offline)
- **Deployment**: Netlify with SPA routing support

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

The app works without environment variables but requires them for Supabase integration:

```bash
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Deployment

### Netlify

1. Connect your repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variables in Netlify dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy

The `public/_redirects` file ensures SPA routing works correctly on Netlify.

### Other Providers

For other hosting providers, ensure:
- Build output goes to `dist/` directory
- All routes redirect to `index.html` for client-side routing
- Environment variables are set in the hosting provider's dashboard

## Database Setup (Optional)

If using Supabase:

1. Create a new Supabase project
2. Run the migrations in `supabase/migrations/`
3. Deploy the edge functions in `supabase/functions/`
4. Set up Row Level Security policies as needed
5. Add environment variables to your hosting provider

The app gracefully handles missing Supabase configuration and works entirely client-side with localStorage.

## Project Structure

```
src/
├── components/          # React components
├── data/               # Static data (recommendations, personas)
├── lib/                # Utilities and Supabase client
└── App.tsx             # Main app with routing

supabase/
├── functions/          # Edge functions for API
└── migrations/         # Database schema migrations

public/
└── _redirects          # Netlify SPA routing configuration
```

## License

MIT
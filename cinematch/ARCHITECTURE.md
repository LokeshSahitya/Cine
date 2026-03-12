# CineMatch Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CINEMATCH PLATFORM                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────┐         ┌─────────────────────────────────┐   │
│  │    ML SYSTEM (Python)   │         │      REACT APP (Frontend)       │   │
│  │                         │         │                                 │   │
│  │  ┌─────────────────┐    │         │  ┌─────────────────────────┐   │   │
│  │  │ Demo Data Gen   │────┼────┐    │  │  Components             │   │   │
│  │  │ (50 movies)     │    │    │    │  │  - HeroSection          │   │   │
│  │  └─────────────────┘    │    │    │  │  - MovieCard            │   │   │
│  │                         │    │    │  │  - MovieRow             │   │   │
│  │  ┌─────────────────┐    │    │    │  │  - MoodSelector         │   │   │
│  │  │ TF-IDF Vector   │────┼────┼────┼──│  - Navbar               │   │   │
│  │  │ (Content Features)│   │    │    │  └─────────────────────────┘   │   │
│  │  └─────────────────┘    │    │    │                                 │   │
│  │                         │    │    │  ┌─────────────────────────┐   │   │
│  │  ┌─────────────────┐    │    │    │  │  Contexts               │   │   │
│  │  │ Cosine Similarity│   │    │    │  │  - AuthContext          │   │   │
│  │  │ (Recommendations)│───┼────┼────┼──│  - ApiKeysContext       │   │   │
│  │  └─────────────────┘    │    │    │  │  - MovieDataContext     │   │   │
│  │                         │    │    │  │  - ThemeContext         │   │   │
│  │  ┌─────────────────┐    │    │    │  └─────────────────────────┘   │   │
│  │  │ Trending Predict │   │    │    │                                 │   │
│  │  │ (ML Model)       │───┼────┼────┼──┐  ┌─────────────────────────┐│   │
│  │  └─────────────────┘    │    │    │  │  │  Pages                  ││   │
│  │                         │    │    │  │  │  - HomePage             ││   │
│  │  ┌─────────────────┐    │    │    │  │  │  - MovieDetailPage      ││   │
│  │  │ Mood Recs       │────┼────┼────┼──┼──│  - SearchPage           ││   │
│  │  │ (9 moods)       │    │    │    │  │  │  - ProfilePage          ││   │
│  │  └─────────────────┘    │    │    │  │  │  - ApiKeysSetupPage     ││   │
│  │                         │    │    │  │  └─────────────────────────┘│   │
│  └─────────────────────────┘    │    │  └─────────────────────────────┘   │
│                                 │    │                                     │
│         │                       │    │           ▲                         │
│         │                       │    │           │                         │
│         ▼                       │    │           │                         │
│  ┌─────────────────────────┐    │    │    ┌─────────────────────────┐     │
│  │   JSON OUTPUT FILES     │────┘    │    │   USER BROWSER STORAGE  │     │
│  │                         │         │    │                         │     │
│  │  - movies_catalog.json  │─────────┼────│  - API Keys (local)     │     │
│  │  - recommendations.json │         │    │  - Watchlist (local)    │     │
│  │  - trending.json        │         │    │  - Ratings (local)      │     │
│  │  - mood_recommendations │         │    │  - Preferences (local)  │     │
│  │  - personalized.json    │         │    │                         │     │
│  │  - genres.json          │         │    └─────────────────────────┘     │
│  └─────────────────────────┘         │                                     │
│                                      │                                     │
│                                      │    ┌─────────────────────────┐     │
│                                      │    │   OPTIONAL EXTERNAL APIs│     │
│                                      │    │                         │     │
│                                      │    │  - TMDB API (movies)    │     │
│                                      └────│  - YouTube API (trailers)│    │
│                                           │  - OpenAI API (AI search)│    │
│                                           │                         │     │
│                                           └─────────────────────────┘     │
│                                                                           │
└───────────────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Build Time (ML System)

```
Python ML System
      │
      ├──► Demo Data Generator ──► 50 Sample Movies
      │
      ├──► TF-IDF Vectorizer ──► Content Features Matrix
      │
      ├──► Cosine Similarity ──► Recommendation Matrix
      │
      ├──► Trending Predictor ──► Trending Scores
      │
      └──► Export to JSON ──► public/data/*.json
```

### 2. Runtime (React App)

```
User Browser
      │
      ├──► Load JSON Data ──► MovieDataContext
      │
      ├──► User Actions ──► Context Updates
      │
      └──► Render UI ──► React Components
```

### 3. Optional API Integration

```
User provides API keys
      │
      ├──► TMDB API ──► Fetch real movie data
      │
      ├──► YouTube API ──► Embed trailers
      │
      └──► OpenAI API ──► AI search & explanations
```

## Key Components

### ML System (`ml_system/`)

| File | Purpose |
|------|---------|
| `recommendation_engine.py` | Main ML engine with TF-IDF + Cosine Similarity |
| `demo_data_generator.py` | Generates 50 sample movies |
| `movie_recommender.py` | TMDB API fetcher (optional) |
| `requirements.txt` | Python dependencies |

### Frontend (`src/`)

| Directory | Contents |
|-----------|----------|
| `components/` | Reusable UI components |
| `contexts/` | React state management |
| `pages/` | Route-level page components |
| `types/` | TypeScript type definitions |

### Generated Data (`public/data/`)

| File | Description |
|------|-------------|
| `movies_catalog.json` | 50 movies with full details |
| `recommendations.json` | Content-based recommendations |
| `trending.json` | ML-predicted trending movies |
| `mood_recommendations.json` | Mood-based movie lists |
| `personalized.json` | User profile recommendations |
| `genres.json` | Genre ID mappings |

## Build Process

```bash
npm run build
    │
    ├──► npm run build:ml
    │       │
    │       └──► python3 recommendation_engine.py
    │               │
    │               └──► Generate JSON files
    │
    └──► npm run build:app
            │
            └──► tsc && vite build
                    │
                    └──► dist/ folder ready
```

## Technology Stack

### Frontend
- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Animation**: GSAP
- **Routing**: React Router

### ML System
- **Language**: Python 3.8+
- **Data Processing**: Pandas, NumPy
- **ML**: Scikit-learn (TF-IDF, Cosine Similarity)
- **Output**: JSON files

### Deployment
- **Type**: Static site
- **Ready for**: Vercel, Netlify, GitHub Pages
- **No backend required**

## Security

- ✅ API keys stored in **localStorage** (client-side only)
- ✅ No server-side storage of user data
- ✅ No environment variables required
- ✅ Works completely offline with demo data

## Performance

- ✅ JSON data cached in browser
- ✅ Lazy loading of movie images
- ✅ Optimized bundle with code splitting
- ✅ Static hosting = fast CDN delivery

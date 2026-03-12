# CineMatch 🎬

**AI-powered movie discovery platform with ML recommendations**

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-19-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6)
![Python](https://img.shields.io/badge/Python-3.12-3776AB)

## 🌐 Live Demo

**[https://5td7h2crlivzm.ok.kimi.link](https://5td7h2crlivzm.ok.kimi.link)**

---

## 📁 Project Structure

```
cinematch/
├── ml_system/                  # Python ML Recommendation System
│   ├── recommendation_engine.py    # Main ML engine (TF-IDF + Cosine Similarity)
│   ├── demo_data_generator.py      # Demo movie data generator
│   └── movie_recommender.py        # TMDB API fetcher (optional)
│
├── src/                        # React Frontend
│   ├── components/             # UI Components
│   │   ├── HeroSection.tsx
│   │   ├── MovieCard.tsx
│   │   ├── MovieRow.tsx
│   │   ├── MoodSelector.tsx
│   │   └── Navbar.tsx
│   │
│   ├── contexts/               # React Contexts
│   │   ├── AuthContext.tsx     # User authentication
│   │   ├── ApiKeysContext.tsx  # API key management
│   │   ├── MovieDataContext.tsx # Movie data provider
│   │   └── ThemeContext.tsx    # Dark theme
│   │
│   ├── pages/                  # Page Components
│   │   ├── HomePage.tsx        # Main discovery page
│   │   ├── MovieDetailPage.tsx # Movie details with trailer
│   │   ├── SearchPage.tsx      # AI-powered search
│   │   ├── ProfilePage.tsx     # User profile & watchlist
│   │   └── ApiKeysSetupPage.tsx # API key configuration
│   │
│   ├── types/                  # TypeScript Types
│   │   └── index.ts
│   │
│   ├── App.tsx                 # Main App Component
│   └── main.tsx                # Entry Point
│
├── public/data/                # Generated ML Data (JSON)
│   ├── movies_catalog.json     # Movie database
│   ├── recommendations.json    # Content-based recommendations
│   ├── trending.json           # ML-predicted trending movies
│   ├── mood_recommendations.json # Mood-based picks
│   ├── personalized.json       # User profile recommendations
│   └── genres.json             # Genre mappings
│
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ 
- **Python** 3.8+ (for ML system)
- **npm** or **yarn**

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd cinematch

# Install dependencies
npm install

# Install Python dependencies (for ML system)
pip install pandas scikit-learn numpy

# Run ML system to generate recommendations
npm run build:ml

# Start development server
npm run dev
```

### Build for Production

```bash
# Full build (ML + App)
npm run build

# The dist/ folder will be ready for deployment
```

---

## 🔑 API Keys Setup

Users can add their own API keys for enhanced functionality. Keys are stored **locally** in the browser.

### Required API Keys:

| Service | Required | Purpose | Get Key |
|---------|----------|---------|---------|
| **TMDB** | Optional* | Movie data, posters, details | [Get Key](https://www.themoviedb.org/settings/api) |
| **YouTube** | Optional | Trailer embedding | [Get Key](https://console.cloud.google.com/apis/credentials) |
| **OpenAI** | Optional | AI search & explanations | [Get Key](https://platform.openai.com/api-keys) |

\* Works with demo data without TMDB key

### How to Add API Keys:

1. **First Login**: You'll be prompted to enter API keys at `/setup`
2. **Profile Settings**: Go to Profile → API Settings anytime
3. **Demo Mode**: Use without keys (limited to 50 demo movies)

---

## 🤖 ML Recommendation System

### How It Works

1. **Content-Based Filtering** using TF-IDF Vectorization
2. **Cosine Similarity** for movie matching
3. **Trending Prediction** using popularity signals

### Features:

- ✅ **TF-IDF Vectorization** on genres, keywords, and overviews
- ✅ **Cosine Similarity Matrix** for fast recommendations
- ✅ **Trending Score Calculation** (popularity + ratings + recency)
- ✅ **Mood-Based Recommendations** (9 different moods)
- ✅ **Personalized Profiles** (5 user archetypes)
- ✅ **Recommendation Explanations** (why a movie was recommended)

### Running ML System Standalone:

```bash
cd ml_system
python3 recommendation_engine.py
```

Output goes to `public/data/` as JSON files.

---

## 🎨 Features

### Core Features:

- 🔍 **Smart Search** - Search by title, genre, actor, or natural language
- 🤖 **AI Recommendations** - Content-based ML recommendations
- 📈 **Trending Movies** - ML-predicted trending titles
- 🎭 **Mood Discovery** - Find movies by feeling (thriller, feel-good, etc.)
- 🎬 **Movie Details** - Posters, trailers, cast, ratings
- 👤 **User Profiles** - Watchlist, ratings, favorite genres
- 🌙 **Dark Theme** - Netflix-inspired cinematic UI

### AI Features (with OpenAI key):

- 🧠 **Natural Language Search** - "90s sci-fi movies with time travel"
- 💬 **Recommendation Explanations** - "Recommended because you like sci-fi"
- 🎯 **Taste Profiling** - Personalized suggestions based on history

---

## 🛠️ Tech Stack

### Frontend:
- **React 19** + **TypeScript**
- **Vite** (build tool)
- **Tailwind CSS** + **shadcn/ui**
- **GSAP** (animations)
- **React Router** (navigation)

### ML System:
- **Python 3.12**
- **Pandas** (data processing)
- **Scikit-learn** (TF-IDF, Cosine Similarity)
- **NumPy** (numerical operations)

### Deployment:
- **Static Hosting** (Vercel-ready)
- **Serverless** (no backend required)

---

## 📊 Data Flow

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Python ML      │────▶│  JSON Files      │────▶│  React App      │
│  System         │     │  (public/data/)  │     │  (Client-side)  │
└─────────────────┘     └──────────────────┘     └─────────────────┘
        │                                               │
        │                                               ▼
        │                                        ┌─────────────────┐
        │                                        │  User Browser   │
        │                                        │  (LocalStorage) │
        │                                        └─────────────────┘
        │                                               │
        ▼                                               ▼
┌─────────────────┐                            ┌─────────────────┐
│  TMDB API       │                            │  API Keys       │
│  (Optional)     │                            │  (User-provided)│
└─────────────────┘                            └─────────────────┘
```

---

## 📝 Environment Variables

No environment variables required! The app uses:

1. **Demo Data** - Pre-loaded 50 movies (works without any keys)
2. **LocalStorage** - User API keys stored locally
3. **Optional APIs** - TMDB/YouTube/OpenAI for enhanced features

---

## 🚢 Deployment

### Vercel (Recommended):

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Netlify:

```bash
# Build the app
npm run build

# Deploy dist/ folder
```

### Static Hosting:

Upload the `dist/` folder to any static hosting service.

---

## 🔧 Customization

### Adding More Movies:

Edit `ml_system/demo_data_generator.py` and add movies to `SAMPLE_MOVIES` or `ADDITIONAL_MOVIES` arrays, then run:

```bash
npm run build:ml
```

### Changing Recommendation Algorithm:

Modify `ml_system/recommendation_engine.py`:

```python
# Adjust TF-IDF parameters
self.vectorizer = TfidfVectorizer(
    max_features=5000,
    stop_words='english',
    ngram_range=(1, 2),
    min_df=1,
    max_df=0.95
)

# Adjust trending weights
df['trending_score'] = (
    0.30 * df.get('popularity_norm', 0.5) +
    0.25 * df.get('vote_average_norm', 0.5) +
    0.25 * df.get('vote_count_norm', 0.5) +
    0.20 * df['recency_score']
)
```

---

## 📄 License

MIT License - feel free to use for personal or commercial projects.

---

## 🙏 Credits

- Movie data from [TMDB](https://www.themoviedb.org/)
- Icons from [Lucide](https://lucide.dev/)
- UI Components from [shadcn/ui](https://ui.shadcn.com/)

---

**Made with ❤️ and 🤖 by CineMatch Team**

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Movie, Recommendation, TrendingMovie, Genre, MoodRecommendation } from '@/types';

interface MovieDataContextType {
  movies: Movie[];
  genres: Genre[];
  trending: TrendingMovie[];
  recommendations: Record<string, { movie: Movie; recommendations: Recommendation[] }>;
  moodRecommendations: MoodRecommendation;
  personalized: Record<string, Recommendation[]>;
  isLoading: boolean;
  error: string | null;
  getMovieById: (id: number) => Movie | undefined;
  getRecommendationsForMovie: (id: number) => Recommendation[];
  getMoviesByGenre: (genre: string) => Movie[];
  getMoviesByMood: (mood: string) => Recommendation[];
  searchMovies: (query: string) => Movie[];
  getMoviesByCast: (castId: number) => Movie[];
}

const MovieDataContext = createContext<MovieDataContextType | undefined>(undefined);

export function MovieDataProvider({ children }: { children: ReactNode }) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [trending, setTrending] = useState<TrendingMovie[]>([]);
  const [recommendations, setRecommendations] = useState<Record<string, { movie: Movie; recommendations: Recommendation[] }>>({});
  const [moodRecommendations, setMoodRecommendations] = useState<MoodRecommendation>({});
  const [personalized, setPersonalized] = useState<Record<string, Recommendation[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Load all JSON data files
        const [
          moviesRes,
          genresRes,
          trendingRes,
          recommendationsRes,
          moodRes,
          personalizedRes
        ] = await Promise.all([
          fetch('/data/movies_catalog.json'),
          fetch('/data/genres.json'),
          fetch('/data/trending.json'),
          fetch('/data/recommendations.json'),
          fetch('/data/mood_recommendations.json'),
          fetch('/data/personalized.json')
        ]);

        if (!moviesRes.ok) throw new Error('Failed to load movies');
        if (!genresRes.ok) throw new Error('Failed to load genres');
        if (!trendingRes.ok) throw new Error('Failed to load trending');
        if (!recommendationsRes.ok) throw new Error('Failed to load recommendations');
        if (!moodRes.ok) throw new Error('Failed to load mood recommendations');
        if (!personalizedRes.ok) throw new Error('Failed to load personalized');

        const [
          moviesData,
          genresData,
          trendingData,
          recommendationsData,
          moodData,
          personalizedData
        ] = await Promise.all([
          moviesRes.json(),
          genresRes.json(),
          trendingRes.json(),
          recommendationsRes.json(),
          moodRes.json(),
          personalizedRes.json()
        ]);

        setMovies(moviesData);
        setGenres(genresData);
        setTrending(trendingData);
        setRecommendations(recommendationsData);
        setMoodRecommendations(moodData);
        setPersonalized(personalizedData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load movie data');
        console.error('Error loading movie data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const getMovieById = (id: number): Movie | undefined => {
    return movies.find(m => m.id === id);
  };

  const getRecommendationsForMovie = (id: number): Recommendation[] => {
    const rec = recommendations[String(id)];
    return rec?.recommendations || [];
  };

  const getMoviesByGenre = (genre: string): Movie[] => {
    return movies.filter(m => m.genres.includes(genre));
  };

  const getMoviesByMood = (mood: string): Recommendation[] => {
    return moodRecommendations[mood] || [];
  };

  const searchMovies = (query: string): Movie[] => {
    const lowerQuery = query.toLowerCase();
    return movies.filter(m => 
      m.title.toLowerCase().includes(lowerQuery) ||
      m.overview.toLowerCase().includes(lowerQuery) ||
      m.genres.some(g => g.toLowerCase().includes(lowerQuery)) ||
      m.cast.some(c => c.name.toLowerCase().includes(lowerQuery)) ||
      m.directors.some(d => d.toLowerCase().includes(lowerQuery))
    );
  };

  const getMoviesByCast = (castId: number): Movie[] => {
    return movies.filter(m => m.cast.some(c => c.id === castId));
  };

  return (
    <MovieDataContext.Provider value={{
      movies,
      genres,
      trending,
      recommendations,
      moodRecommendations,
      personalized,
      isLoading,
      error,
      getMovieById,
      getRecommendationsForMovie,
      getMoviesByGenre,
      getMoviesByMood,
      searchMovies,
      getMoviesByCast
    }}>
      {children}
    </MovieDataContext.Provider>
  );
}

export function useMovieData() {
  const context = useContext(MovieDataContext);
  if (context === undefined) {
    throw new Error('useMovieData must be used within a MovieDataProvider');
  }
  return context;
}

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Sparkles } from 'lucide-react';
import { useMovieData } from '@/contexts/MovieDataContext';
import type { Movie } from '@/types';
import MovieCard from '@/components/MovieCard';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import { toast } from 'sonner';

// Simulated AI search - in production, this would use OpenAI API
const simulateAISearch = async (query: string): Promise<string[]> => {
  // This is a mock function - in production, this would call OpenAI API
  return new Promise((resolve) => {
    setTimeout(() => {
      // Return relevant keywords based on query
      const keywords: Record<string, string[]> = {
        'sci-fi': ['sci-fi', 'space', 'future', 'robot', 'alien', 'technology'],
        'action': ['action', 'adventure', 'explosive', 'fast-paced', 'combat'],
        'comedy': ['comedy', 'funny', 'humor', 'romantic', 'feel-good'],
        'horror': ['horror', 'scary', 'supernatural', 'thriller', 'dark'],
        'drama': ['drama', 'emotional', 'character study', 'relationship'],
        'thriller': ['thriller', 'suspense', 'mystery', 'psychological'],
      };
      
      const lowerQuery = query.toLowerCase();
      for (const [key, words] of Object.entries(keywords)) {
        if (lowerQuery.includes(key)) {
          resolve(words);
          return;
        }
      }
      resolve([]);
    }, 500);
  });
};

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  
  const { movies, searchMovies, genres } = useMovieData();
  const { getOpenAIKey } = useApiKeys();
  
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Movie[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [useAI, setUseAI] = useState(false);

  const performSearch = useCallback(async () => {
    if (!query.trim() && selectedGenres.length === 0) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    
    try {
      let searchResults: Movie[] = [];
      
      if (useAI && getOpenAIKey()) {
        // AI-powered search
        const aiKeywords = await simulateAISearch(query);
        
        // Search using AI-expanded keywords
        searchResults = movies.filter(movie => {
          const content = `${movie.title} ${movie.overview} ${movie.genres.join(' ')} ${movie.keywords?.join(' ')}`.toLowerCase();
          return aiKeywords.some(keyword => content.includes(keyword)) ||
                 query.toLowerCase().split(' ').some(word => content.includes(word));
        });
        
        toast.success('AI search completed');
      } else {
        // Regular search
        searchResults = searchMovies(query);
      }
      
      // Apply filters
      if (selectedGenres.length > 0) {
        searchResults = searchResults.filter(m => 
          selectedGenres.some(g => m.genres.includes(g))
        );
      }
      
      if (minRating > 0) {
        searchResults = searchResults.filter(m => m.vote_average >= minRating);
      }
      
      setResults(searchResults);
      
      // Update URL
      if (query) {
        setSearchParams({ q: query });
      }
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Search failed');
    } finally {
      setIsSearching(false);
    }
  }, [query, selectedGenres, minRating, useAI, movies, searchMovies, getOpenAIKey, setSearchParams]);

  useEffect(() => {
    if (initialQuery) {
      performSearch();
    }
  }, [initialQuery]);

  const toggleGenre = (genre: string) => {
    setSelectedGenres(prev => 
      prev.includes(genre) 
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };

  const clearFilters = () => {
    setSelectedGenres([]);
    setMinRating(0);
  };

  return (
    <main className="min-h-screen bg-[#0B0D10] pt-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Header */}
        <h1 className="text-3xl md:text-4xl font-bold text-[#F4F6F8] mb-8">
          Search Movies
        </h1>

        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A9B2BD]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && performSearch()}
            placeholder="Search titles, genres, actors, or describe what you want..."
            className="w-full pl-12 pr-32 py-4 bg-[#14181C] border border-white/10 rounded-xl text-[#F4F6F8] placeholder:text-[#A9B2BD]/60 focus:outline-none focus:border-[#FF3D3D]/50"
          />
          <button
            onClick={performSearch}
            disabled={isSearching}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2 bg-[#FF3D3D] hover:bg-[#FF3D3D]/90 text-white font-medium rounded-lg disabled:opacity-50"
          >
            {isSearching ? 'Searching...' : 'Search'}
          </button>
        </div>

        {/* AI Search Toggle */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 bg-[#14181C] border border-white/10 rounded-lg text-[#A9B2BD] hover:text-[#F4F6F8] transition-colors"
            >
              <Filter className="w-4 h-4" />
              Filters
              {selectedGenres.length > 0 && (
                <span className="px-2 py-0.5 bg-[#FF3D3D] text-white text-xs rounded-full">
                  {selectedGenres.length}
                </span>
              )}
            </button>
            
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={useAI}
                onChange={(e) => setUseAI(e.target.checked)}
                className="w-4 h-4 rounded border-white/20 bg-[#14181C] text-[#FF3D3D] focus:ring-[#FF3D3D]"
              />
              <Sparkles className="w-4 h-4 text-[#FF3D3D]" />
              <span className="text-sm text-[#A9B2BD]">AI Search</span>
            </label>
          </div>

          {getOpenAIKey() && (
            <p className="text-xs text-[#A9B2BD]">
              OpenAI API key detected
            </p>
          )}
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="mb-8 p-6 bg-[#14181C] border border-white/10 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#F4F6F8]">Filters</h3>
              <button
                onClick={clearFilters}
                className="text-sm text-[#FF3D3D] hover:underline"
              >
                Clear all
              </button>
            </div>

            {/* Genre Filter */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-[#A9B2BD] mb-3">Genres</h4>
              <div className="flex flex-wrap gap-2">
                {genres.map((genre) => (
                  <button
                    key={genre.id}
                    onClick={() => toggleGenre(genre.name)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      selectedGenres.includes(genre.name)
                        ? 'bg-[#FF3D3D] text-white'
                        : 'bg-white/5 text-[#A9B2BD] hover:bg-white/10'
                    }`}
                  >
                    {genre.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating Filter */}
            <div>
              <h4 className="text-sm font-medium text-[#A9B2BD] mb-3">
                Minimum Rating: {minRating > 0 ? `${minRating}+` : 'Any'}
              </h4>
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={minRating}
                onChange={(e) => setMinRating(parseFloat(e.target.value))}
                className="w-full max-w-md"
              />
              <div className="flex justify-between max-w-md text-xs text-[#A9B2BD] mt-1">
                <span>Any</span>
                <span>5</span>
                <span>10</span>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        <div className="mt-8">
          {results.length > 0 ? (
            <>
              <p className="text-[#A9B2BD] mb-6">
                Found {results.length} result{results.length !== 1 ? 's' : ''}
                {query && ` for "${query}"`}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                {results.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            </>
          ) : (query || selectedGenres.length > 0) ? (
            <div className="text-center py-16">
              <p className="text-[#A9B2BD] text-lg mb-4">
                No movies found{query ? ` for "${query}"` : ''}
              </p>
              <button
                onClick={() => {
                  setQuery('');
                  clearFilters();
                  setResults([]);
                }}
                className="text-[#FF3D3D] hover:underline"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="text-center py-16">
              <Search className="w-16 h-16 text-[#A9B2BD]/30 mx-auto mb-4" />
              <p className="text-[#A9B2BD] text-lg">
                Start typing to search for movies
              </p>
              <p className="text-[#A9B2BD]/60 text-sm mt-2">
                Try searching by title, genre, actor, or description
              </p>
            </div>
          )}
        </div>

        {/* Quick Searches */}
        {!query && results.length === 0 && (
          <div className="mt-12">
            <h3 className="text-lg font-semibold text-[#F4F6F8] mb-4">
              Popular Searches
            </h3>
            <div className="flex flex-wrap gap-2">
              {[
                'Christopher Nolan',
                'Sci-Fi',
                'Oscar winners',
                '90s classics',
                'Action movies',
                'Feel-good comedies',
                'Psychological thrillers',
                'Based on true story'
              ].map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    setQuery(term);
                    performSearch();
                  }}
                  className="px-4 py-2 bg-[#14181C] border border-white/10 rounded-full text-[#A9B2BD] hover:text-[#F4F6F8] hover:border-[#FF3D3D]/50 transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

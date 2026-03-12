import { useState, useEffect } from 'react';
import { User, Film, Star, Heart, Settings, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useMovieData } from '@/contexts/MovieDataContext';
import type { Movie } from '@/types';
import MovieCard from '@/components/MovieCard';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { getMovieById } = useMovieData();
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [activeTab, setActiveTab] = useState<'watchlist' | 'ratings' | 'settings'>('watchlist');
  const [favoriteGenres, setFavoriteGenres] = useState<string[]>(user?.favoriteGenres || []);

  useEffect(() => {
    // Load watchlist
    const watchlistIds = JSON.parse(localStorage.getItem('cinematch_watchlist') || '[]');
    const movies = watchlistIds.map((id: number) => getMovieById(id)).filter(Boolean);
    setWatchlist(movies);
  }, [getMovieById]);

  const removeFromWatchlist = (movieId: number) => {
    const watchlistIds = JSON.parse(localStorage.getItem('cinematch_watchlist') || '[]');
    const newWatchlist = watchlistIds.filter((id: number) => id !== movieId);
    localStorage.setItem('cinematch_watchlist', JSON.stringify(newWatchlist));
    setWatchlist(prev => prev.filter(m => m.id !== movieId));
    toast.success('Removed from watchlist');
  };

  const toggleFavoriteGenre = (genre: string) => {
    const newGenres = favoriteGenres.includes(genre)
      ? favoriteGenres.filter(g => g !== genre)
      : [...favoriteGenres, genre];
    setFavoriteGenres(newGenres);
    updateProfile({ favoriteGenres: newGenres });
  };

  const allGenres = [
    'Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 
    'Drama', 'Fantasy', 'Horror', 'Romance', 'Sci-Fi', 'Thriller'
  ];

  return (
    <main className="min-h-screen bg-[#0B0D10] pt-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-center gap-6 mb-12">
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden bg-[#14181C] border-4 border-[#FF3D3D]/20">
            {user?.picture ? (
              <img src={user.picture} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <User className="w-12 h-12 md:w-16 md:h-16 text-[#A9B2BD]" />
              </div>
            )}
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-2xl md:text-3xl font-bold text-[#F4F6F8]">{user?.name}</h1>
            <p className="text-[#A9B2BD]">{user?.email}</p>
            <div className="flex items-center justify-center md:justify-start gap-4 mt-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-[#FF3D3D]">{watchlist.length}</p>
                <p className="text-xs text-[#A9B2BD]">Watchlist</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-[#FF3D3D]">{favoriteGenres.length}</p>
                <p className="text-xs text-[#A9B2BD]">Favorite Genres</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-white/10">
          {[
            { id: 'watchlist', label: 'Watchlist', icon: Film },
            { id: 'ratings', label: 'My Ratings', icon: Star },
            { id: 'settings', label: 'Preferences', icon: Settings },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
                activeTab === tab.id
                  ? 'text-[#FF3D3D] border-[#FF3D3D]'
                  : 'text-[#A9B2BD] border-transparent hover:text-[#F4F6F8]'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {activeTab === 'watchlist' && (
            <div>
              <h2 className="text-xl font-bold text-[#F4F6F8] mb-6">My Watchlist</h2>
              {watchlist.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                  {watchlist.map((movie) => (
                    <div key={movie.id} className="relative group">
                      <MovieCard movie={movie} showAddButton={false} />
                      <button
                        onClick={() => removeFromWatchlist(movie.id)}
                        className="absolute top-2 right-2 p-2 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <Film className="w-16 h-16 text-[#A9B2BD]/30 mx-auto mb-4" />
                  <p className="text-[#A9B2BD]">Your watchlist is empty</p>
                  <p className="text-[#A9B2BD]/60 text-sm mt-2">
                    Start adding movies you want to watch
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'ratings' && (
            <div>
              <h2 className="text-xl font-bold text-[#F4F6F8] mb-6">My Ratings</h2>
              <div className="text-center py-16">
                <Star className="w-16 h-16 text-[#A9B2BD]/30 mx-auto mb-4" />
                <p className="text-[#A9B2BD]">No ratings yet</p>
                <p className="text-[#A9B2BD]/60 text-sm mt-2">
                  Rate movies to get better recommendations
                </p>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <h2 className="text-xl font-bold text-[#F4F6F8] mb-6">Movie Preferences</h2>
              
              {/* Favorite Genres */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-[#F4F6F8] mb-4">
                  Favorite Genres
                </h3>
                <p className="text-[#A9B2BD] text-sm mb-4">
                  Select your favorite genres to get better recommendations
                </p>
                <div className="flex flex-wrap gap-2">
                  {allGenres.map((genre) => (
                    <button
                      key={genre}
                      onClick={() => toggleFavoriteGenre(genre)}
                      className={`px-4 py-2 rounded-full text-sm transition-colors ${
                        favoriteGenres.includes(genre)
                          ? 'bg-[#FF3D3D] text-white'
                          : 'bg-white/5 text-[#A9B2BD] hover:bg-white/10'
                      }`}
                    >
                      <Heart className={`w-3 h-3 inline mr-1 ${favoriteGenres.includes(genre) ? 'fill-current' : ''}`} />
                      {genre}
                    </button>
                  ))}
                </div>
              </div>

              {/* API Settings Link */}
              <div className="p-6 bg-[#14181C] border border-white/10 rounded-xl">
                <h3 className="text-lg font-medium text-[#F4F6F8] mb-2">
                  API Settings
                </h3>
                <p className="text-[#A9B2BD] text-sm mb-4">
                  Manage your TMDB, YouTube, and OpenAI API keys
                </p>
                <Button
                  onClick={() => window.location.href = '/setup'}
                  variant="outline"
                  className="border-white/20 text-[#F4F6F8] hover:bg-white/10"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Manage API Keys
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

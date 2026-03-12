import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Clock, Calendar, Play, Plus, Share2, ArrowLeft, User } from 'lucide-react';
import { useMovieData } from '@/contexts/MovieDataContext';
import type { Movie, Recommendation } from '@/types';
import { Button } from '@/components/ui/button';
import MovieRow from '@/components/MovieRow';
import { toast } from 'sonner';

export default function MovieDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { getMovieById, getRecommendationsForMovie, getMoviesByCast } = useMovieData();
  const [movie, setMovie] = useState<Movie | undefined>();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [castMovies, setCastMovies] = useState<Movie[]>([]);
  const [showTrailer, setShowTrailer] = useState(false);
  const [isInWatchlist, setIsInWatchlist] = useState(false);

  useEffect(() => {
    if (id) {
      const movieId = parseInt(id);
      const foundMovie = getMovieById(movieId);
      setMovie(foundMovie);
      
      if (foundMovie) {
        const recs = getRecommendationsForMovie(movieId);
        setRecommendations(recs);
        
        // Get other movies from the first cast member
        if (foundMovie.cast && foundMovie.cast.length > 0) {
          const castMovieList = getMoviesByCast(foundMovie.cast[0].id)
            .filter(m => m.id !== movieId)
            .slice(0, 10);
          setCastMovies(castMovieList);
        }
        
        // Check watchlist
        const watchlist = JSON.parse(localStorage.getItem('cinematch_watchlist') || '[]');
        setIsInWatchlist(watchlist.includes(movieId));
      }
    }
  }, [id, getMovieById, getRecommendationsForMovie, getMoviesByCast]);

  const toggleWatchlist = () => {
    if (!movie) return;
    
    const watchlist = JSON.parse(localStorage.getItem('cinematch_watchlist') || '[]');
    let newWatchlist;
    
    if (isInWatchlist) {
      newWatchlist = watchlist.filter((id: number) => id !== movie.id);
      toast.success('Removed from watchlist');
    } else {
      newWatchlist = [...watchlist, movie.id];
      toast.success('Added to watchlist');
    }
    
    localStorage.setItem('cinematch_watchlist', JSON.stringify(newWatchlist));
    setIsInWatchlist(!isInWatchlist);
  };

  const shareMovie = () => {
    if (navigator.share) {
      navigator.share({
        title: movie?.title,
        text: movie?.overview,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    }
  };

  if (!movie) {
    return (
      <div className="min-h-screen bg-[#0B0D10] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#A9B2BD]">Movie not found</p>
          <Link to="/" className="text-[#FF3D3D] hover:underline mt-4 inline-block">
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#0B0D10]">
      {/* Back Button */}
      <div className="fixed top-20 left-4 z-40">
        <Link
          to="/"
          className="flex items-center gap-2 px-4 py-2 bg-black/50 backdrop-blur-sm rounded-full text-[#F4F6F8] hover:bg-black/70 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>
      </div>

      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-end">
        {/* Backdrop */}
        <div className="absolute inset-0">
          {movie.backdrop_url ? (
            <img
              src={movie.backdrop_url}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#14181C] to-[#0B0D10]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D10]/80 to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 py-12">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Poster */}
            <div className="w-48 md:w-64 flex-shrink-0 mx-auto md:mx-0">
              <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-2xl">
                <img
                  src={movie.poster_url}
                  alt={movie.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl md:text-5xl font-bold text-[#F4F6F8] mb-4">
                {movie.title}
              </h1>

              {movie.tagline && (
                <p className="text-lg text-[#A9B2BD] italic mb-4">
                  "{movie.tagline}"
                </p>
              )}

              {/* Meta */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-6">
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <span className="text-[#F4F6F8] font-semibold">
                    {movie.vote_average.toFixed(1)}
                  </span>
                  <span className="text-[#A9B2BD]">/10</span>
                </div>
                <span className="text-[#A9B2BD]">•</span>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-[#A9B2BD]" />
                  <span className="text-[#A9B2BD]">
                    {new Date(movie.release_date).getFullYear()}
                  </span>
                </div>
                <span className="text-[#A9B2BD]">•</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-[#A9B2BD]" />
                  <span className="text-[#A9B2BD]">{movie.runtime} min</span>
                </div>
              </div>

              {/* Genres */}
              <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-6">
                {movie.genres.map((genre) => (
                  <span
                    key={genre}
                    className="px-3 py-1 bg-white/10 rounded-full text-sm text-[#A9B2BD]"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              {/* Overview */}
              <p className="text-[#F4F6F8]/80 text-lg leading-relaxed mb-8 max-w-2xl">
                {movie.overview}
              </p>

              {/* Actions */}
              <div className="flex flex-wrap justify-center md:justify-start gap-4">
                {movie.trailer_key && (
                  <Button
                    onClick={() => setShowTrailer(true)}
                    className="bg-[#FF3D3D] hover:bg-[#FF3D3D]/90 text-white"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Watch Trailer
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={toggleWatchlist}
                  className={`border-white/20 ${
                    isInWatchlist
                      ? 'bg-[#FF3D3D] border-[#FF3D3D] text-white'
                      : 'text-[#F4F6F8] hover:bg-white/10'
                  }`}
                >
                  <Plus className={`w-4 h-4 mr-2 ${isInWatchlist ? 'hidden' : ''}`} />
                  {isInWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
                </Button>
                <Button
                  variant="outline"
                  onClick={shareMovie}
                  className="border-white/20 text-[#F4F6F8] hover:bg-white/10"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>

              {/* Directors */}
              {movie.directors && movie.directors.length > 0 && (
                <div className="mt-6">
                  <span className="text-[#A9B2BD]">Directed by: </span>
                  <span className="text-[#F4F6F8]">
                    {movie.directors.join(', ')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Cast Section */}
      {movie.cast && movie.cast.length > 0 && (
        <section className="py-12 px-4 md:px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl font-bold text-[#F4F6F8] mb-6">Cast</h2>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
              {movie.cast.map((member) => (
                <div
                  key={member.id}
                  className="flex-shrink-0 w-32 text-center"
                >
                  <div className="w-24 h-24 mx-auto mb-3 rounded-full overflow-hidden bg-[#14181C]">
                    {member.profile_path ? (
                      <img
                        src={member.profile_path}
                        alt={member.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="w-10 h-10 text-[#A9B2BD]/30" />
                      </div>
                    )}
                  </div>
                  <p className="text-sm font-medium text-[#F4F6F8] line-clamp-1">
                    {member.name}
                  </p>
                  <p className="text-xs text-[#A9B2BD] line-clamp-1">
                    {member.character}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <section className="py-12 px-4 md:px-8 bg-[#14181C]/50">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl font-bold text-[#F4F6F8] mb-2">
              Similar Movies
            </h2>
            <p className="text-[#A9B2BD] mb-6">
              Because you liked {movie.title}
            </p>
            <MovieRow movies={recommendations} title="" />
          </div>
        </section>
      )}

      {/* Cast Movies */}
      {castMovies.length > 0 && (
        <section className="py-12 px-4 md:px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl font-bold text-[#F4F6F8] mb-2">
              More with {movie.cast?.[0]?.name}
            </h2>
            <p className="text-[#A9B2BD] mb-6">
              Other movies featuring this actor
            </p>
            <MovieRow movies={castMovies} title="" />
          </div>
        </section>
      )}

      {/* Trailer Modal */}
      {showTrailer && movie.trailer_key && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setShowTrailer(false)}
        >
          <div className="relative w-full max-w-4xl aspect-video">
            <iframe
              src={`https://www.youtube.com/embed/${movie.trailer_key}?autoplay=1`}
              title="Movie Trailer"
              className="w-full h-full rounded-xl"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <button
              onClick={() => setShowTrailer(false)}
              className="absolute -top-10 right-0 text-white hover:text-[#FF3D3D]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

import { Link } from 'react-router-dom';
import { Star, Plus, Play } from 'lucide-react';
import type { Movie, Recommendation, TrendingMovie } from '@/types';

interface MovieCardProps {
  movie: Movie | Recommendation | TrendingMovie;
  showRating?: boolean;
  showAddButton?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function MovieCard({ 
  movie, 
  showRating = true, 
  showAddButton = true,
  size = 'md',
  className = ''
}: MovieCardProps) {
  const sizeClasses = {
    sm: 'w-32 md:w-40',
    md: 'w-40 md:w-48',
    lg: 'w-48 md:w-56'
  };

  const isTrending = 'trending_score' in movie;
  const isRecommendation = 'similarity_score' in movie;

  return (
    <Link 
      to={`/movie/${movie.id}`}
      className={`group relative flex-shrink-0 ${sizeClasses[size]} ${className}`}
    >
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-[#14181C]">
        {/* Poster Image */}
        {movie.poster_url ? (
          <img
            src={movie.poster_url}
            alt={movie.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#14181C] to-[#0B0D10]">
            <Play className="w-12 h-12 text-[#A9B2BD]/30" />
          </div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Rating Badge */}
        {showRating && 'vote_average' in movie && (
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 bg-black/60 backdrop-blur-sm rounded-full">
            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
            <span className="text-xs font-medium text-white">
              {movie.vote_average.toFixed(1)}
            </span>
          </div>
        )}

        {/* Trending Score */}
        {isTrending && (
          <div className="absolute top-2 right-2 px-2 py-1 bg-[#FF3D3D]/90 backdrop-blur-sm rounded-full">
            <span className="text-xs font-medium text-white">
              #{Math.round(movie.trending_score * 100)}
            </span>
          </div>
        )}

        {/* Similarity Score */}
        {isRecommendation && (
          <div className="absolute top-2 right-2 px-2 py-1 bg-[#FF3D3D]/90 backdrop-blur-sm rounded-full">
            <span className="text-xs font-medium text-white">
              {Math.round(movie.similarity_score * 100)}%
            </span>
          </div>
        )}

        {/* Add Button */}
        {showAddButton && (
          <button
            onClick={(e) => {
              e.preventDefault();
              // Add to watchlist logic
            }}
            className="absolute bottom-2 right-2 p-2 bg-[#FF3D3D] rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 hover:bg-[#FF3D3D]/80"
          >
            <Plus className="w-4 h-4 text-white" />
          </button>
        )}

        {/* Play Icon on Hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-12 h-12 rounded-full bg-[#FF3D3D]/90 flex items-center justify-center backdrop-blur-sm">
            <Play className="w-5 h-5 text-white ml-1" />
          </div>
        </div>
      </div>

      {/* Title */}
      <h3 className="mt-2 text-sm font-medium text-[#F4F6F8] line-clamp-1 group-hover:text-[#FF3D3D] transition-colors">
        {movie.title}
      </h3>

      {/* Meta Info */}
      <div className="flex items-center gap-2 mt-1">
        {'release_date' in movie && movie.release_date && (
          <span className="text-xs text-[#A9B2BD]">
            {new Date(movie.release_date).getFullYear()}
          </span>
        )}
        {'genres' in movie && movie.genres && movie.genres.length > 0 && (
          <>
            <span className="text-xs text-[#A9B2BD]">•</span>
            <span className="text-xs text-[#A9B2BD] line-clamp-1">
              {movie.genres[0]}
            </span>
          </>
        )}
      </div>
    </Link>
  );
}

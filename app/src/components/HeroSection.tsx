import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Play, Info, Sparkles } from 'lucide-react';
import type { Movie } from '@/types';
import { Button } from '@/components/ui/button';

interface HeroSectionProps {
  featuredMovie?: Movie;
}

export default function HeroSection({ featuredMovie }: HeroSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleMovieClick = () => {
    if (featuredMovie) {
      navigate(`/movie/${featuredMovie.id}`);
    }
  };

  return (
    <section 
      ref={sectionRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0">
        {featuredMovie?.backdrop_url ? (
          <img
            src={featuredMovie.backdrop_url}
            alt={featuredMovie.title}
            className={`w-full h-full object-cover transition-all duration-1000 ${
              isVisible ? 'scale-100 opacity-100' : 'scale-110 opacity-0'
            }`}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#14181C] via-[#0B0D10] to-[#14181C]" />
        )}
        {/* Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D10]/80 via-transparent to-[#0B0D10]/80" />
      </div>

      {/* Content */}
      <div className={`relative z-10 w-full max-w-4xl mx-auto px-4 transition-all duration-700 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      }`}>
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-[#F4F6F8] mb-2">
            Cine<span className="text-[#FF3D3D]">Match</span>
          </h1>
          <p className="text-lg md:text-xl text-[#A9B2BD]">
            Find your next obsession.
          </p>
        </div>

        {/* Search Card */}
        <div className="bg-[#0B0D10]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 md:p-8">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A9B2BD]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, genres, actors..."
              className="w-full pl-12 pr-4 py-4 bg-[#14181C] border border-white/10 rounded-full text-[#F4F6F8] placeholder:text-[#A9B2BD]/60 focus:outline-none focus:border-[#FF3D3D]/50 transition-colors"
            />
          </form>

          {/* Quick Suggestions */}
          <div className="flex flex-wrap gap-2 mb-6">
            <span className="text-sm text-[#A9B2BD]">Try:</span>
            {['Psychological thrillers', 'Sci-fi epics', '90s classics', 'Feel-good comedies'].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => navigate(`/search?q=${encodeURIComponent(suggestion)}`)}
                className="text-sm text-[#FF3D3D] hover:text-[#FF3D3D]/80 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>

          {/* CTA Button */}
          <Button
            onClick={() => navigate('/?section=recommendations')}
            className="w-full py-6 bg-[#FF3D3D] hover:bg-[#FF3D3D]/90 text-white font-semibold rounded-full"
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Start Exploring
          </Button>
        </div>

        {/* Featured Movie */}
        {featuredMovie && (
          <div className="mt-12 flex flex-col md:flex-row items-center gap-6">
            <div className="flex-1 text-center md:text-left">
              <p className="text-sm text-[#FF3D3D] font-medium mb-2">FEATURED</p>
              <h2 className="text-2xl md:text-3xl font-bold text-[#F4F6F8] mb-2">
                {featuredMovie.title}
              </h2>
              <p className="text-[#A9B2BD] line-clamp-2 mb-4">
                {featuredMovie.overview}
              </p>
              <div className="flex gap-3 justify-center md:justify-start">
                <Button
                  onClick={handleMovieClick}
                  className="bg-[#FF3D3D] hover:bg-[#FF3D3D]/90 text-white"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Watch Trailer
                </Button>
                <Button
                  variant="outline"
                  onClick={handleMovieClick}
                  className="border-white/20 text-[#F4F6F8] hover:bg-white/10"
                >
                  <Info className="w-4 h-4 mr-2" />
                  More Info
                </Button>
              </div>
            </div>
            {featuredMovie.poster_url && (
              <div 
                onClick={handleMovieClick}
                className="w-32 md:w-40 flex-shrink-0 cursor-pointer group"
              >
                <div className="aspect-[2/3] rounded-lg overflow-hidden">
                  <img
                    src={featuredMovie.poster_url}
                    alt={featuredMovie.title}
                    className="w-full h-full object-cover transition-transform group-hover:scale-110"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Label */}
      <div className="absolute bottom-8 right-8 text-right">
        <p className="text-xs text-[#A9B2BD]/60 font-mono tracking-wider">
          AI-POWERED DISCOVERY
        </p>
      </div>
    </section>
  );
}

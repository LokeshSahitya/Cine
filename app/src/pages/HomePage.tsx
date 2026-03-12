import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import HeroSection from '@/components/HeroSection';
import MovieRow from '@/components/MovieRow';
import MoodSelector from '@/components/MoodSelector';
import { useMovieData } from '@/contexts/MovieDataContext';
import type { Movie, Recommendation } from '@/types';
import { Sparkles, TrendingUp, Clock, Heart, Brain, Film } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const { 
    movies, 
    trending, 
    getRecommendationsForMovie, 
    getMoviesByMood,
    personalized,
    isLoading 
  } = useMovieData();
  
  const [searchParams] = useSearchParams();
  const moodParam = searchParams.get('mood');
  const [selectedMood, setSelectedMood] = useState<string | null>(moodParam);
  const [moodMovies, setMoodMovies] = useState<Recommendation[]>([]);
  const [featuredMovie, setFeaturedMovie] = useState<Movie | undefined>();
  const [aiPicks, setAiPicks] = useState<Recommendation[]>([]);
  
  const sectionsRef = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (movies.length > 0) {
      // Set featured movie (highest rated)
      const sorted = [...movies].sort((a, b) => b.vote_average - a.vote_average);
      setFeaturedMovie(sorted[0]);
      
      // Get AI picks for a sample movie
      const sampleRecs = getRecommendationsForMovie(sorted[0]?.id || 1);
      setAiPicks(sampleRecs);
    }
  }, [movies, getRecommendationsForMovie]);

  useEffect(() => {
    if (moodParam) {
      setSelectedMood(moodParam);
      const moodRecs = getMoviesByMood(moodParam);
      setMoodMovies(moodRecs);
    }
  }, [moodParam, getMoviesByMood]);

  useEffect(() => {
    // GSAP ScrollTrigger animations
    const ctx = gsap.context(() => {
      sectionsRef.current.forEach((section) => {
        if (section) {
          gsap.fromTo(
            section,
            { opacity: 0, y: 50 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 80%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }
      });
    });

    return () => ctx.revert();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B0D10] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#FF3D3D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#F4F6F8]">Loading movies...</p>
        </div>
      </div>
    );
  }

  // Get new releases (movies from last 5 years)
  const newReleases = [...movies]
    .filter(m => new Date(m.release_date).getFullYear() >= 2019)
    .sort((a, b) => new Date(b.release_date).getTime() - new Date(a.release_date).getTime())
    .slice(0, 15);

  // Get highly rated movies
  const topRated = [...movies]
    .sort((a, b) => b.vote_average - a.vote_average)
    .slice(0, 15);

  return (
    <main className="bg-[#0B0D10] min-h-screen">
      {/* Hero Section */}
      <HeroSection featuredMovie={featuredMovie} />

      {/* AI Picks Section */}
      <section 
        ref={(el) => { sectionsRef.current[0] = el; }}
        className="py-16 px-4 md:px-8"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <Sparkles className="w-6 h-6 text-[#FF3D3D]" />
            <h2 className="text-2xl md:text-3xl font-bold text-[#F4F6F8]">
              AI Picks for You
            </h2>
          </div>
          <p className="text-[#A9B2BD] mb-6 max-w-2xl">
            A shortlist built from what you love—genres, eras, actors, and moods.
          </p>
          <MovieRow 
            movies={aiPicks.length > 0 ? aiPicks : trending.slice(0, 10)} 
            title=""
            showRating={true}
          />
        </div>
      </section>

      {/* Trending Now Section */}
      <section 
        ref={(el) => { sectionsRef.current[1] = el; }}
        className="py-16 px-4 md:px-8 bg-[#14181C]/50"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <TrendingUp className="w-6 h-6 text-[#FF3D3D]" />
            <h2 className="text-2xl md:text-3xl font-bold text-[#F4F6F8]">
              Trending Now
            </h2>
          </div>
          <p className="text-[#A9B2BD] mb-6 max-w-2xl">
            Ranked by real-time popularity, ratings, and chatter.
          </p>
          <MovieRow 
            movies={trending.slice(0, 15)} 
            title=""
            showRating={true}
          />
        </div>
      </section>

      {/* Mood Selector */}
      <section 
        ref={(el) => { sectionsRef.current[2] = el; }}
        id="moods"
      >
        <MoodSelector />
      </section>

      {/* Mood Results */}
      {selectedMood && moodMovies.length > 0 && (
        <section className="py-16 px-4 md:px-8 bg-[#14181C]/30">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-[#F4F6F8] mb-6 capitalize">
              {selectedMood.replace('_', ' ')} Movies
            </h2>
            <MovieRow movies={moodMovies} title="" />
          </div>
        </section>
      )}

      {/* New Releases */}
      <section 
        ref={(el) => { sectionsRef.current[3] = el; }}
        className="py-16 px-4 md:px-8"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <Clock className="w-6 h-6 text-[#FF3D3D]" />
            <h2 className="text-2xl md:text-3xl font-bold text-[#F4F6F8]">
              New This Week
            </h2>
          </div>
          <p className="text-[#A9B2BD] mb-6 max-w-2xl">
            The latest releases worth your time—updated every Friday.
          </p>
          <MovieRow movies={newReleases} title="" />
        </div>
      </section>

      {/* Top Rated */}
      <section 
        ref={(el) => { sectionsRef.current[4] = el; }}
        className="py-16 px-4 md:px-8 bg-[#14181C]/50"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <Heart className="w-6 h-6 text-[#FF3D3D]" />
            <h2 className="text-2xl md:text-3xl font-bold text-[#F4F6F8]">
              All-Time Favorites
            </h2>
          </div>
          <MovieRow movies={topRated} title="" />
        </div>
      </section>

      {/* Personalized Recommendations */}
      {personalized['sci_fi_fan'] && (
        <section 
          ref={(el) => { sectionsRef.current[5] = el; }}
          className="py-16 px-4 md:px-8"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <Brain className="w-6 h-6 text-[#FF3D3D]" />
              <h2 className="text-2xl md:text-3xl font-bold text-[#F4F6F8]">
                Based on Your Taste
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(personalized).slice(0, 3).map(([profile, recs]) => (
                <div key={profile} className="bg-[#14181C]/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-[#F4F6F8] mb-4 capitalize">
                    {profile.replace('_', ' ')} Picks
                  </h3>
                  <div className="space-y-3">
                    {recs.slice(0, 3).map((movie) => (
                      <div key={movie.id} className="flex items-center gap-3">
                        <div className="w-12 h-16 rounded overflow-hidden flex-shrink-0">
                          <img 
                            src={movie.poster_url} 
                            alt={movie.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#F4F6F8] truncate">
                            {movie.title}
                          </p>
                          <p className="text-xs text-[#A9B2BD]">
                            {movie.genres[0]} • {movie.vote_average.toFixed(1)}★
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Genre Explorer */}
      <section 
        ref={(el) => { sectionsRef.current[6] = el; }}
        className="py-16 px-4 md:px-8 bg-[#14181C]/50"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <Film className="w-6 h-6 text-[#FF3D3D]" />
            <h2 className="text-2xl md:text-3xl font-bold text-[#F4F6F8]">
              Browse by Genre
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {['Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Drama', 'Fantasy', 'Horror', 'Romance', 'Sci-Fi', 'Thriller', 'War'].map((genre) => (
              <button
                key={genre}
                onClick={() => window.location.href = `/search?q=${encodeURIComponent(genre)}`}
                className="p-4 bg-[#0B0D10] border border-white/10 rounded-xl hover:border-[#FF3D3D]/50 hover:bg-[#14181C] transition-all group"
              >
                <span className="text-[#A9B2BD] group-hover:text-[#F4F6F8] transition-colors">
                  {genre}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-24 px-4 md:px-8">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-[#F4F6F8] mb-4">
            Ready for your next obsession?
          </h2>
          <p className="text-[#A9B2BD] mb-8">
            Search, mood-match, or let AI pick. It's free.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="px-8 py-3 bg-[#FF3D3D] hover:bg-[#FF3D3D]/90 text-white font-semibold rounded-full transition-colors"
            >
              Get Started
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 md:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Film className="w-6 h-6 text-[#FF3D3D]" />
            <span className="text-lg font-bold text-[#F4F6F8]">
              Cine<span className="text-[#FF3D3D]">Match</span>
            </span>
          </div>
          <div className="flex gap-6 text-sm text-[#A9B2BD]">
            <a href="#" className="hover:text-[#F4F6F8] transition-colors">Privacy</a>
            <a href="#" className="hover:text-[#F4F6F8] transition-colors">Terms</a>
            <a href="#" className="hover:text-[#F4F6F8] transition-colors">Contact</a>
          </div>
          <p className="text-sm text-[#A9B2BD]/60">
            © 2024 CineMatch. AI-powered movie discovery.
          </p>
        </div>
      </footer>
    </main>
  );
}

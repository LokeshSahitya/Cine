import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Smile, Frown, Moon, Zap, Heart, Sun, Drama, Laugh } from 'lucide-react';

interface Mood {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
}

const moods: Mood[] = [
  { id: 'thriller', label: 'Thriller', icon: <Zap className="w-5 h-5" />, color: '#FF3D3D' },
  { id: 'feel_good', label: 'Feel-Good', icon: <Smile className="w-5 h-5" />, color: '#22C55E' },
  { id: 'late_night', label: 'Late-Night', icon: <Moon className="w-5 h-5" />, color: '#6366F1' },
  { id: 'retro', label: 'Retro', icon: <Sun className="w-5 h-5" />, color: '#F59E0B' },
  { id: 'visually_stunning', label: 'Visually Stunning', icon: <Drama className="w-5 h-5" />, color: '#EC4899' },
  { id: 'slow_burn', label: 'Slow-Burn', icon: <Frown className="w-5 h-5" />, color: '#6B7280' },
  { id: 'action', label: 'Action', icon: <Zap className="w-5 h-5" />, color: '#EF4444' },
  { id: 'romantic', label: 'Romantic', icon: <Heart className="w-5 h-5" />, color: '#E91E63' },
  { id: 'dark_comedy', label: 'Dark Comedy', icon: <Laugh className="w-5 h-5" />, color: '#8B5CF6' },
];

export default function MoodSelector() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleMoodSelect = (moodId: string) => {
    setSelectedMood(moodId);
    navigate(`/?mood=${moodId}`);
  };

  return (
    <section className="py-16 md:py-24 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-[#F4F6F8] mb-4">
            How do you feel?
          </h2>
          <p className="text-[#A9B2BD] max-w-xl mx-auto">
            Select a mood and let our AI curate the perfect watchlist for your current vibe.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 md:gap-4">
          {moods.map((mood) => (
            <button
              key={mood.id}
              onClick={() => handleMoodSelect(mood.id)}
              className={`
                flex items-center gap-2 px-5 py-3 rounded-full border transition-all duration-300
                ${selectedMood === mood.id 
                  ? 'bg-[#FF3D3D] border-[#FF3D3D] text-white' 
                  : 'bg-transparent border-white/20 text-[#A9B2BD] hover:border-[#FF3D3D]/50 hover:text-[#F4F6F8]'
                }
              `}
            >
              {mood.icon}
              <span className="font-medium">{mood.label}</span>
            </button>
          ))}
        </div>

        <div className="text-center mt-8">
          <button
            onClick={() => selectedMood && navigate(`/?mood=${selectedMood}`)}
            disabled={!selectedMood}
            className={`
              px-8 py-3 rounded-full font-semibold transition-all duration-300
              ${selectedMood 
                ? 'bg-[#FF3D3D] text-white hover:bg-[#FF3D3D]/90' 
                : 'bg-white/10 text-[#A9B2BD] cursor-not-allowed'
              }
            `}
          >
            Show me picks
          </button>
        </div>
      </div>
    </section>
  );
}

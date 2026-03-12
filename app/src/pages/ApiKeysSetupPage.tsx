import { useState } from 'react';
import { Key, Eye, EyeOff, Check, ExternalLink, AlertCircle, Info } from 'lucide-react';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface ApiKeyInput {
  key: keyof typeof API_KEY_INFO;
  value: string;
  show: boolean;
}

const API_KEY_INFO = {
  tmdb: {
    name: 'TMDB API Key',
    description: 'Required for fetching movie data, posters, and detailed information.',
    link: 'https://www.themoviedb.org/settings/api',
    linkText: 'Get TMDB API Key',
    required: true,
    placeholder: 'Enter your TMDB API key'
  },
  youtube: {
    name: 'YouTube Data API Key',
    description: 'Optional. Required for fetching and embedding movie trailers.',
    link: 'https://console.cloud.google.com/apis/credentials',
    linkText: 'Get YouTube API Key',
    required: false,
    placeholder: 'Enter your YouTube Data API key (optional)'
  },
  openai: {
    name: 'OpenAI API Key',
    description: 'Optional. Enables AI-powered natural language search and recommendation explanations.',
    link: 'https://platform.openai.com/api-keys',
    linkText: 'Get OpenAI API Key',
    required: false,
    placeholder: 'Enter your OpenAI API key (optional)'
  }
};

export default function ApiKeysSetupPage() {
  const { apiKeys, updateApiKeys, hasRequiredKeys } = useApiKeys();
  const { completeSetup } = useAuth();
  
  const [inputs, setInputs] = useState<Record<string, ApiKeyInput>>({
    tmdb: { key: 'tmdb', value: apiKeys.tmdb || '', show: false },
    youtube: { key: 'youtube', value: apiKeys.youtube || '', show: false },
    openai: { key: 'openai', value: apiKeys.openai || '', show: false }
  });
  const [isSaving, setIsSaving] = useState(false);

  const toggleShow = (key: string) => {
    setInputs(prev => ({
      ...prev,
      [key]: { ...prev[key], show: !prev[key].show }
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    try {
      const updates: Record<string, string> = {};
      
      Object.entries(inputs).forEach(([key, input]) => {
        if (input.value.trim()) {
          updates[key] = input.value.trim();
        }
      });
      
      updateApiKeys(updates);
      
      if (updates.tmdb) {
        toast.success('API keys saved successfully!');
        completeSetup();
        
        // Redirect to home after a delay
        setTimeout(() => {
          window.location.href = '/';
        }, 1500);
      } else {
        toast.error('TMDB API key is required');
      }
    } catch (error) {
      toast.error('Failed to save API keys');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkip = () => {
    // Use demo data mode
    toast.info('Using demo data mode. You can add API keys later in settings.');
    completeSetup();
    window.location.href = '/';
  };

  return (
    <main className="min-h-screen bg-[#0B0D10] pt-20">
      <div className="max-w-2xl mx-auto px-4 md:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-[#FF3D3D]/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Key className="w-8 h-8 text-[#FF3D3D]" />
          </div>
          <h1 className="text-3xl font-bold text-[#F4F6F8] mb-4">
            API Key Setup
          </h1>
          <p className="text-[#A9B2BD]">
            Configure your API keys to unlock the full CineMatch experience.
            Your keys are stored locally and never shared.
          </p>
        </div>

        {/* Info Banner */}
        <div className="mb-8 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-blue-200">
                <strong>Privacy First:</strong> All API keys are stored locally in your browser. 
                They are never sent to our servers or shared with third parties.
              </p>
            </div>
          </div>
        </div>

        {/* API Key Inputs */}
        <div className="space-y-6 mb-8">
          {Object.entries(API_KEY_INFO).map(([key, info]) => (
            <div key={key} className="p-6 bg-[#14181C] border border-white/10 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <label className="text-lg font-medium text-[#F4F6F8]">
                  {info.name}
                  {info.required && (
                    <span className="ml-2 text-xs text-[#FF3D3D]">Required</span>
                  )}
                </label>
                <a
                  href={info.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[#FF3D3D] hover:underline flex items-center gap-1"
                >
                  {info.linkText}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              
              <p className="text-sm text-[#A9B2BD] mb-4">{info.description}</p>
              
              <div className="relative">
                <input
                  type={inputs[key].show ? 'text' : 'password'}
                  value={inputs[key].value}
                  onChange={(e) => setInputs(prev => ({
                    ...prev,
                    [key]: { ...prev[key], value: e.target.value }
                  }))}
                  placeholder={info.placeholder}
                  className="w-full pr-12 pl-4 py-3 bg-[#0B0D10] border border-white/10 rounded-lg text-[#F4F6F8] placeholder:text-[#A9B2BD]/40 focus:outline-none focus:border-[#FF3D3D]/50"
                />
                <button
                  type="button"
                  onClick={() => toggleShow(key)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A9B2BD] hover:text-[#F4F6F8]"
                >
                  {inputs[key].show ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              
              {apiKeys[key as keyof typeof apiKeys] && !inputs[key].value && (
                <p className="mt-2 text-sm text-green-400 flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  API key already configured
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 py-6 bg-[#FF3D3D] hover:bg-[#FF3D3D]/90 text-white font-semibold"
          >
            {isSaving ? 'Saving...' : 'Save API Keys'}
          </Button>
          
          <Button
            onClick={handleSkip}
            variant="outline"
            className="flex-1 py-6 border-white/20 text-[#A9B2BD] hover:text-[#F4F6F8] hover:bg-white/5"
          >
            Use Demo Data
          </Button>
        </div>

        {/* Demo Mode Info */}
        <div className="mt-8 p-4 bg-[#14181C] border border-white/10 rounded-xl">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#A9B2BD] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-[#A9B2BD]">
                <strong>Demo Mode:</strong> If you choose to use demo data, CineMatch will work 
                with a limited set of pre-loaded movies. You can always add your API keys later 
                in the profile settings to access the full TMDB database.
              </p>
            </div>
          </div>
        </div>

        {/* Current Status */}
        {hasRequiredKeys && (
          <div className="mt-8 p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-green-400" />
              <p className="text-sm text-green-200">
                Your API keys are configured and ready to use!
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

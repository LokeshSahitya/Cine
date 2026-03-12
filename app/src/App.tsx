import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { ApiKeysProvider } from './contexts/ApiKeysContext';
import { MovieDataProvider } from './contexts/MovieDataContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import MovieDetailPage from './pages/MovieDetailPage';
import SearchPage from './pages/SearchPage';
import ProfilePage from './pages/ProfilePage';
import ApiKeysSetupPage from './pages/ApiKeysSetupPage';
import './App.css';

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate initial data loading
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B0D10] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#FF3D3D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#F4F6F8] text-lg font-medium">Loading CineMatch...</p>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <ApiKeysProvider>
          <MovieDataProvider>
            <Router>
              <div className="min-h-screen bg-[#0B0D10] text-[#F4F6F8]">
                <Navbar />
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/movie/:id" element={<MovieDetailPage />} />
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/setup" element={<ApiKeysSetupPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
                <Toaster 
                  position="bottom-right" 
                  toastOptions={{
                    style: {
                      background: '#14181C',
                      color: '#F4F6F8',
                      border: '1px solid rgba(244,246,248,0.08)'
                    }
                  }}
                />
              </div>
            </Router>
          </MovieDataProvider>
        </ApiKeysProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

#!/usr/bin/env python3
"""
CineMatch Movie Recommendation System
Builds content-based recommendations using TF-IDF + Cosine Similarity
and trending predictions using popularity signals.
"""

import json
import requests
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler
from datetime import datetime, timedelta
import time
import os
from typing import List, Dict, Any, Tuple

# TMDB API Configuration
TMDB_API_KEY = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1YjBlMWRjM2E3YmY4ZGRkY2Y0ZjA5NjFiMTQ3YjEyOCIsIm5iZiI6MTc0MTg0MjE0NS41ODUsInN1YiI6IjY3ZDIzZjIxNDRkNjQ0YTNlYjYxODA0MyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.z0D7PX9e0cCYNyDT0P3X3D0z3Z3Z3Z3Z3Z3Z3Z3Z3Z3"  # Public demo key
TMDB_BASE_URL = "https://api.themoviedb.org/3"
TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p"

class MovieDataFetcher:
    """Fetches movie data from TMDB API"""
    
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
    
    def fetch_popular_movies(self, pages: int = 10) -> List[Dict]:
        """Fetch popular movies from TMDB"""
        movies = []
        for page in range(1, pages + 1):
            try:
                url = f"{TMDB_BASE_URL}/movie/popular"
                params = {"page": page}
                response = requests.get(url, headers=self.headers, params=params, timeout=30)
                if response.status_code == 200:
                    data = response.json()
                    movies.extend(data.get("results", []))
                time.sleep(0.25)  # Rate limiting
            except Exception as e:
                print(f"Error fetching page {page}: {e}")
        return movies
    
    def fetch_top_rated_movies(self, pages: int = 5) -> List[Dict]:
        """Fetch top rated movies"""
        movies = []
        for page in range(1, pages + 1):
            try:
                url = f"{TMDB_BASE_URL}/movie/top_rated"
                params = {"page": page}
                response = requests.get(url, headers=self.headers, params=params, timeout=30)
                if response.status_code == 200:
                    data = response.json()
                    movies.extend(data.get("results", []))
                time.sleep(0.25)
            except Exception as e:
                print(f"Error fetching top rated page {page}: {e}")
        return movies
    
    def fetch_now_playing(self, pages: int = 3) -> List[Dict]:
        """Fetch now playing movies"""
        movies = []
        for page in range(1, pages + 1):
            try:
                url = f"{TMDB_BASE_URL}/movie/now_playing"
                params = {"page": page}
                response = requests.get(url, headers=self.headers, params=params, timeout=30)
                if response.status_code == 200:
                    data = response.json()
                    movies.extend(data.get("results", []))
                time.sleep(0.25)
            except Exception as e:
                print(f"Error fetching now playing page {page}: {e}")
        return movies
    
    def fetch_upcoming_movies(self, pages: int = 3) -> List[Dict]:
        """Fetch upcoming movies"""
        movies = []
        for page in range(1, pages + 1):
            try:
                url = f"{TMDB_BASE_URL}/movie/upcoming"
                params = {"page": page}
                response = requests.get(url, headers=self.headers, params=params, timeout=30)
                if response.status_code == 200:
                    data = response.json()
                    movies.extend(data.get("results", []))
                time.sleep(0.25)
            except Exception as e:
                print(f"Error fetching upcoming page {page}: {e}")
        return movies
    
    def fetch_movie_details(self, movie_id: int) -> Dict:
        """Fetch detailed movie information including credits and keywords"""
        try:
            url = f"{TMDB_BASE_URL}/movie/{movie_id}"
            params = {
                "append_to_response": "credits,keywords,videos",
                "language": "en-US"
            }
            response = requests.get(url, headers=self.headers, params=params, timeout=30)
            if response.status_code == 200:
                return response.json()
        except Exception as e:
            print(f"Error fetching movie {movie_id}: {e}")
        return {}
    
    def fetch_genres(self) -> List[Dict]:
        """Fetch all movie genres"""
        try:
            url = f"{TMDB_BASE_URL}/genre/movie/list"
            response = requests.get(url, headers=self.headers, timeout=30)
            if response.status_code == 200:
                return response.json().get("genres", [])
        except Exception as e:
            print(f"Error fetching genres: {e}")
        return []
    
    def get_image_url(self, path: str, size: str = "w500") -> str:
        """Generate full image URL"""
        if not path:
            return ""
        return f"{TMDB_IMAGE_BASE}/{size}{path}"


class ContentBasedRecommender:
    """Content-based recommendation using TF-IDF and Cosine Similarity"""
    
    def __init__(self, movies_df: pd.DataFrame):
        self.movies_df = movies_df.copy()
        self.tfidf_matrix = None
        self.cosine_sim = None
        self.vectorizer = None
        self.indices = None
        
    def _create_content_features(self) -> pd.Series:
        """Create combined text features for each movie"""
        features = []
        
        for _, movie in self.movies_df.iterrows():
            # Combine genres, keywords, and overview
            genres = " ".join(movie.get('genres_list', []))
            keywords = " ".join(movie.get('keywords_list', []))
            overview = movie.get('overview', '')
            
            # Weight different features
            content = f"{genres} {genres} {keywords} {keywords} {overview}"
            features.append(content.lower())
        
        return pd.Series(features, index=self.movies_df.index)
    
    def fit(self):
        """Build TF-IDF matrix and cosine similarity"""
        print("Building content features...")
        content = self._create_content_features()
        
        print("Creating TF-IDF vectors...")
        self.vectorizer = TfidfVectorizer(
            max_features=5000,
            stop_words='english',
            ngram_range=(1, 2),
            min_df=2,
            max_df=0.8
        )
        
        self.tfidf_matrix = self.vectorizer.fit_transform(content)
        
        print("Computing cosine similarity matrix...")
        self.cosine_sim = cosine_similarity(self.tfidf_matrix, self.tfidf_matrix)
        
        # Create title to index mapping
        self.indices = pd.Series(
            self.movies_df.index, 
            index=self.movies_df['title'].str.lower()
        ).drop_duplicates()
        
        print(f"Model fitted on {len(self.movies_df)} movies")
        return self
    
    def get_recommendations(self, title: str, n: int = 10) -> List[Dict]:
        """Get movie recommendations based on title"""
        title = title.lower()
        if title not in self.indices:
            return []
        
        idx = self.indices[title]
        sim_scores = list(enumerate(self.cosine_sim[idx]))
        sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
        sim_scores = sim_scores[1:n+1]  # Exclude the movie itself
        
        movie_indices = [i[0] for i in sim_scores]
        recommendations = []
        
        for i, movie_idx in enumerate(movie_indices):
            movie = self.movies_df.iloc[movie_idx]
            recommendations.append({
                'id': int(movie['id']),
                'title': movie['title'],
                'similarity_score': float(sim_scores[i][1]),
                'poster_path': movie.get('poster_path', ''),
                'backdrop_path': movie.get('backdrop_path', ''),
                'vote_average': float(movie.get('vote_average', 0)),
                'overview': movie.get('overview', '')[:200] + '...' if len(movie.get('overview', '')) > 200 else movie.get('overview', ''),
                'release_date': movie.get('release_date', ''),
                'genres': movie.get('genres_list', [])
            })
        
        return recommendations
    
    def get_recommendations_by_id(self, movie_id: int, n: int = 10) -> List[Dict]:
        """Get recommendations by movie ID"""
        movie_row = self.movies_df[self.movies_df['id'] == movie_id]
        if movie_row.empty:
            return []
        title = movie_row.iloc[0]['title']
        return self.get_recommendations(title, n)
    
    def get_recommendations_by_features(self, genres: List[str] = None, 
                                       keywords: List[str] = None, 
                                       n: int = 10) -> List[Dict]:
        """Get recommendations based on feature preferences"""
        # Create a query vector
        query_parts = []
        if genres:
            query_parts.extend(genres * 2)  # Weight genres
        if keywords:
            query_parts.extend(keywords * 2)  # Weight keywords
        
        query_text = " ".join(query_parts).lower()
        query_vec = self.vectorizer.transform([query_text])
        
        # Calculate similarity with all movies
        sim_scores = cosine_similarity(query_vec, self.tfidf_matrix).flatten()
        
        # Get top matches
        top_indices = sim_scores.argsort()[-n:][::-1]
        
        recommendations = []
        for idx in top_indices:
            movie = self.movies_df.iloc[idx]
            recommendations.append({
                'id': int(movie['id']),
                'title': movie['title'],
                'similarity_score': float(sim_scores[idx]),
                'poster_path': movie.get('poster_path', ''),
                'backdrop_path': movie.get('backdrop_path', ''),
                'vote_average': float(movie.get('vote_average', 0)),
                'overview': movie.get('overview', '')[:200] + '...' if len(movie.get('overview', '')) > 200 else movie.get('overview', ''),
                'release_date': movie.get('release_date', ''),
                'genres': movie.get('genres_list', [])
            })
        
        return recommendations


class TrendingPredictor:
    """Predict trending movies based on popularity signals"""
    
    def __init__(self, movies_df: pd.DataFrame):
        self.movies_df = movies_df.copy()
        self.scaler = MinMaxScaler()
        
    def calculate_trending_score(self) -> pd.DataFrame:
        """Calculate trending score based on multiple signals"""
        df = self.movies_df.copy()
        
        # Normalize features
        features_to_normalize = ['popularity', 'vote_average', 'vote_count']
        
        for feature in features_to_normalize:
            if feature in df.columns:
                df[f'{feature}_norm'] = self.scaler.fit_transform(
                    df[[feature]].fillna(0)
                )
        
        # Calculate recency score (newer movies get higher score)
        current_year = datetime.now().year
        df['release_year'] = pd.to_datetime(df['release_date'], errors='coerce').dt.year.fillna(2000)
        df['recency_score'] = np.exp(-0.3 * (current_year - df['release_year']))
        df['recency_score'] = df['recency_score'].clip(0, 1)
        
        # Calculate weighted trending score
        df['trending_score'] = (
            0.35 * df.get('popularity_norm', 0) +
            0.25 * df.get('vote_average_norm', 0) +
            0.20 * df.get('vote_count_norm', 0) +
            0.20 * df['recency_score']
        )
        
        return df.sort_values('trending_score', ascending=False)
    
    def get_trending_movies(self, n: int = 20) -> List[Dict]:
        """Get top trending movies"""
        trending_df = self.calculate_trending_score()
        top_movies = trending_df.head(n)
        
        trending_list = []
        for _, movie in top_movies.iterrows():
            trending_list.append({
                'id': int(movie['id']),
                'title': movie['title'],
                'trending_score': float(movie['trending_score']),
                'poster_path': movie.get('poster_path', ''),
                'backdrop_path': movie.get('backdrop_path', ''),
                'vote_average': float(movie.get('vote_average', 0)),
                'popularity': float(movie.get('popularity', 0)),
                'overview': movie.get('overview', '')[:200] + '...' if len(movie.get('overview', '')) > 200 else movie.get('overview', ''),
                'release_date': movie.get('release_date', ''),
                'genres': movie.get('genres_list', [])
            })
        
        return trending_list


class MovieDataProcessor:
    """Process and enrich movie data"""
    
    def __init__(self, fetcher: MovieDataFetcher):
        self.fetcher = fetcher
        
    def process_movies(self, movies: List[Dict]) -> pd.DataFrame:
        """Process raw movie data into DataFrame"""
        df = pd.DataFrame(movies)
        
        # Remove duplicates
        df = df.drop_duplicates(subset=['id'])
        
        # Add full image URLs
        df['poster_url'] = df['poster_path'].apply(
            lambda x: self.fetcher.get_image_url(x, 'w500') if x else ''
        )
        df['backdrop_url'] = df['backdrop_path'].apply(
            lambda x: self.fetcher.get_image_url(x, 'original') if x else ''
        )
        
        return df
    
    def enrich_with_details(self, df: pd.DataFrame, sample_size: int = 200) -> pd.DataFrame:
        """Enrich movies with detailed information"""
        # Sample movies for detailed fetching (to avoid rate limits)
        sample_df = df.sample(min(sample_size, len(df))) if len(df) > sample_size else df
        
        enriched_data = []
        print(f"Enriching {len(sample_df)} movies with details...")
        
        for idx, row in sample_df.iterrows():
            try:
                details = self.fetcher.fetch_movie_details(row['id'])
                if details:
                    # Extract genres
                    genres = [g['name'] for g in details.get('genres', [])]
                    
                    # Extract keywords
                    keywords_data = details.get('keywords', {}).get('keywords', [])
                    keywords = [k['name'] for k in keywords_data]
                    
                    # Extract cast
                    cast_data = details.get('credits', {}).get('cast', [])[:10]
                    cast = [{'id': c['id'], 'name': c['name'], 'character': c['character'], 
                            'profile_path': self.fetcher.get_image_url(c['profile_path'], 'w185') if c.get('profile_path') else ''} 
                           for c in cast_data]
                    
                    # Extract crew (director, etc.)
                    crew_data = details.get('credits', {}).get('crew', [])
                    directors = [c['name'] for c in crew_data if c['job'] == 'Director']
                    
                    # Extract trailer
                    videos = details.get('videos', {}).get('results', [])
                    trailer = next((v for v in videos if v['type'] == 'Trailer' and v['site'] == 'YouTube'), None)
                    
                    enriched_data.append({
                        **row.to_dict(),
                        'genres_list': genres,
                        'keywords_list': keywords,
                        'cast': cast,
                        'directors': directors,
                        'runtime': details.get('runtime', 0),
                        'budget': details.get('budget', 0),
                        'revenue': details.get('revenue', 0),
                        'tagline': details.get('tagline', ''),
                        'trailer_key': trailer['key'] if trailer else None,
                        'status': details.get('status', '')
                    })
                
                time.sleep(0.1)  # Rate limiting
            except Exception as e:
                print(f"Error enriching movie {row['id']}: {e}")
        
        return pd.DataFrame(enriched_data)


class CineMatchEngine:
    """Main engine that orchestrates data fetching and model building"""
    
    def __init__(self, api_key: str):
        self.fetcher = MovieDataFetcher(api_key)
        self.processor = MovieDataProcessor(self.fetcher)
        self.recommender = None
        self.trending_predictor = None
        self.movies_df = None
        
    def build_dataset(self) -> pd.DataFrame:
        """Build comprehensive movie dataset"""
        print("=== Building CineMatch Dataset ===")
        
        # Fetch movies from different sources
        print("Fetching popular movies...")
        popular = self.fetcher.fetch_popular_movies(pages=15)
        
        print("Fetching top rated movies...")
        top_rated = self.fetcher.fetch_top_rated_movies(pages=5)
        
        print("Fetching now playing movies...")
        now_playing = self.fetcher.fetch_now_playing(pages=3)
        
        print("Fetching upcoming movies...")
        upcoming = self.fetcher.fetch_upcoming_movies(pages=3)
        
        # Combine and deduplicate
        all_movies = popular + top_rated + now_playing + upcoming
        print(f"Total movies fetched: {len(all_movies)}")
        
        # Process basic data
        df = self.processor.process_movies(all_movies)
        print(f"Unique movies: {len(df)}")
        
        # Enrich with details
        df = self.processor.enrich_with_details(df, sample_size=250)
        print(f"Enriched movies: {len(df)}")
        
        self.movies_df = df
        return df
    
    def build_models(self):
        """Build recommendation and trending models"""
        if self.movies_df is None or len(self.movies_df) == 0:
            raise ValueError("Dataset not built. Call build_dataset first.")
        
        print("\n=== Building Recommendation Models ===")
        
        # Build content-based recommender
        self.recommender = ContentBasedRecommender(self.movies_df)
        self.recommender.fit()
        
        # Build trending predictor
        self.trending_predictor = TrendingPredictor(self.movies_df)
        
        print("Models built successfully!")
    
    def generate_recommendations_for_all(self, n: int = 10) -> Dict:
        """Generate recommendations for all movies in dataset"""
        if self.recommender is None:
            raise ValueError("Models not built. Call build_models first.")
        
        print("\n=== Generating Recommendations ===")
        all_recommendations = {}
        
        for _, movie in self.movies_df.iterrows():
            try:
                recs = self.recommender.get_recommendations_by_id(movie['id'], n=n)
                if recs:
                    all_recommendations[str(movie['id'])] = {
                        'movie': {
                            'id': int(movie['id']),
                            'title': movie['title'],
                            'poster_path': movie.get('poster_path', ''),
                            'backdrop_path': movie.get('backdrop_path', ''),
                            'vote_average': float(movie.get('vote_average', 0)),
                            'genres': movie.get('genres_list', [])
                        },
                        'recommendations': recs
                    }
            except Exception as e:
                print(f"Error generating recommendations for {movie['title']}: {e}")
        
        return all_recommendations
    
    def export_to_json(self, output_dir: str = "./output"):
        """Export all data and models to JSON for frontend use"""
        os.makedirs(output_dir, exist_ok=True)
        
        print("\n=== Exporting to JSON ===")
        
        # 1. Export movie catalog
        catalog = []
        for _, movie in self.movies_df.iterrows():
            catalog.append({
                'id': int(movie['id']),
                'title': movie['title'],
                'overview': movie.get('overview', ''),
                'poster_path': movie.get('poster_path', ''),
                'poster_url': movie.get('poster_url', ''),
                'backdrop_path': movie.get('backdrop_path', ''),
                'backdrop_url': movie.get('backdrop_url', ''),
                'vote_average': float(movie.get('vote_average', 0)),
                'vote_count': int(movie.get('vote_count', 0)),
                'popularity': float(movie.get('popularity', 0)),
                'release_date': movie.get('release_date', ''),
                'genres': movie.get('genres_list', []),
                'keywords': movie.get('keywords_list', []),
                'cast': movie.get('cast', []),
                'directors': movie.get('directors', []),
                'runtime': movie.get('runtime', 0),
                'trailer_key': movie.get('trailer_key'),
                'tagline': movie.get('tagline', '')
            })
        
        with open(f"{output_dir}/movies_catalog.json", 'w', encoding='utf-8') as f:
            json.dump(catalog, f, indent=2, ensure_ascii=False)
        print(f"Exported {len(catalog)} movies to movies_catalog.json")
        
        # 2. Export recommendations
        recommendations = self.generate_recommendations_for_all(n=10)
        with open(f"{output_dir}/recommendations.json", 'w', encoding='utf-8') as f:
            json.dump(recommendations, f, indent=2, ensure_ascii=False)
        print(f"Exported recommendations for {len(recommendations)} movies")
        
        # 3. Export trending movies
        trending = self.trending_predictor.get_trending_movies(n=30)
        with open(f"{output_dir}/trending.json", 'w', encoding='utf-8') as f:
            json.dump(trending, f, indent=2, ensure_ascii=False)
        print(f"Exported {len(trending)} trending movies")
        
        # 4. Export genre mappings
        genres = self.fetcher.fetch_genres()
        with open(f"{output_dir}/genres.json", 'w', encoding='utf-8') as f:
            json.dump(genres, f, indent=2, ensure_ascii=False)
        print(f"Exported {len(genres)} genres")
        
        # 5. Export mood-based recommendations
        mood_recommendations = self._generate_mood_recommendations()
        with open(f"{output_dir}/mood_recommendations.json", 'w', encoding='utf-8') as f:
            json.dump(mood_recommendations, f, indent=2, ensure_ascii=False)
        print(f"Exported mood recommendations")
        
        # 6. Export metadata
        metadata = {
            'generated_at': datetime.now().isoformat(),
            'total_movies': len(catalog),
            'total_recommendations': len(recommendations),
            'total_trending': len(trending),
            'version': '1.0.0'
        }
        with open(f"{output_dir}/metadata.json", 'w', encoding='utf-8') as f:
            json.dump(metadata, f, indent=2)
        
        print("\n=== Export Complete ===")
        return output_dir
    
    def _generate_mood_recommendations(self) -> Dict:
        """Generate recommendations for different moods"""
        moods = {
            'thriller': ['thriller', 'suspense', 'mystery', 'psychological', 'tense'],
            'feel_good': ['comedy', 'family', 'animation', 'romance', 'uplifting', 'heartwarming'],
            'late_night': ['horror', 'thriller', 'noir', 'dark', 'intense'],
            'retro': ['classic', 'vintage', '80s', '90s', 'nostalgia'],
            'visually_stunning': ['sci-fi', 'fantasy', 'adventure', 'spectacle', 'cinematography'],
            'slow_burn': ['drama', 'indie', 'character study', 'thoughtful', 'meditative'],
            'action': ['action', 'adventure', 'superhero', 'fast-paced', 'explosive'],
            'romantic': ['romance', 'love', 'relationship', 'emotional', 'date night'],
            'dark_comedy': ['comedy', 'dark', 'satire', 'quirky', 'witty']
        }
        
        mood_recs = {}
        for mood, keywords in moods.items():
            try:
                recs = self.recommender.get_recommendations_by_features(
                    keywords=keywords, n=15
                )
                mood_recs[mood] = recs
            except Exception as e:
                print(f"Error generating mood recommendations for {mood}: {e}")
                mood_recs[mood] = []
        
        return mood_recs


def main():
    """Main entry point"""
    # Use demo API key (in production, use environment variable)
    api_key = os.getenv('TMDB_API_KEY', TMDB_API_KEY)
    
    engine = CineMatchEngine(api_key)
    
    # Build dataset
    engine.build_dataset()
    
    # Build models
    engine.build_models()
    
    # Export to JSON
    output_dir = engine.export_to_json(output_dir="./output")
    
    print(f"\nAll data exported to: {output_dir}")
    print("Ready for frontend integration!")


if __name__ == "__main__":
    main()

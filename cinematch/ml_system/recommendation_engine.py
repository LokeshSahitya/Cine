#!/usr/bin/env python3
"""
CineMatch Recommendation Engine
Builds content-based recommendations using TF-IDF + Cosine Similarity
Exports all data as JSON for frontend use.
"""

import json
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler
from datetime import datetime
from typing import List, Dict, Any
import os

# Import demo data
from demo_data_generator import generate_full_movie_data, generate_genres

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
            # Combine genres, keywords, and overview with weights
            genres = " ".join(movie.get('genres', []))
            keywords = " ".join(movie.get('keywords', []))
            overview = movie.get('overview', '')
            
            # Weight different features (genres and keywords weighted more)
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
            min_df=1,
            max_df=0.95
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
                'similarity_score': round(float(sim_scores[i][1]), 3),
                'poster_url': movie.get('poster_url', ''),
                'backdrop_url': movie.get('backdrop_url', ''),
                'vote_average': float(movie.get('vote_average', 0)),
                'overview': movie.get('overview', '')[:150] + '...' if len(movie.get('overview', '')) > 150 else movie.get('overview', ''),
                'release_date': movie.get('release_date', ''),
                'genres': movie.get('genres', [])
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
                'similarity_score': round(float(sim_scores[idx]), 3),
                'poster_url': movie.get('poster_url', ''),
                'backdrop_url': movie.get('backdrop_url', ''),
                'vote_average': float(movie.get('vote_average', 0)),
                'overview': movie.get('overview', '')[:150] + '...' if len(movie.get('overview', '')) > 150 else movie.get('overview', ''),
                'release_date': movie.get('release_date', ''),
                'genres': movie.get('genres', [])
            })
        
        return recommendations
    
    def get_explanation(self, source_id: int, recommended_id: int) -> str:
        """Generate explanation for why a movie was recommended"""
        source = self.movies_df[self.movies_df['id'] == source_id]
        recommended = self.movies_df[self.movies_df['id'] == recommended_id]
        
        if source.empty or recommended.empty:
            return "Recommended based on content similarity."
        
        source = source.iloc[0]
        recommended = recommended.iloc[0]
        
        # Find common genres
        source_genres = set(source.get('genres', []))
        rec_genres = set(recommended.get('genres', []))
        common_genres = source_genres & rec_genres
        
        # Find common keywords
        source_keywords = set(source.get('keywords', []))
        rec_keywords = set(recommended.get('keywords', []))
        common_keywords = source_keywords & rec_keywords
        
        explanations = []
        if common_genres:
            explanations.append(f"shares {', '.join(list(common_genres)[:2])} themes")
        if common_keywords:
            explanations.append(f"features similar elements like {', '.join(list(common_keywords)[:2])}")
        
        if explanations:
            return f"Recommended because it {' and '.join(explanations)}."
        return "Recommended based on overall content similarity."


class TrendingPredictor:
    """Predict trending movies based on popularity signals"""
    
    def __init__(self, movies_df: pd.DataFrame):
        self.movies_df = movies_df.copy()
        self.scaler = MinMaxScaler()
        
    def calculate_trending_score(self) -> pd.DataFrame:
        """Calculate trending score based on multiple signals"""
        df = self.movies_df.copy()
        
        # Normalize features
        features = ['popularity', 'vote_average', 'vote_count']
        for feature in features:
            if feature in df.columns:
                df[f'{feature}_norm'] = self.scaler.fit_transform(
                    df[[feature]].fillna(df[feature].median())
                )
        
        # Calculate recency score (newer movies get higher score)
        current_year = datetime.now().year
        df['release_year'] = pd.to_datetime(df['release_date'], errors='coerce').dt.year.fillna(2010)
        df['recency_score'] = np.exp(-0.2 * np.abs(current_year - df['release_year']))
        df['recency_score'] = df['recency_score'].clip(0.3, 1)
        
        # Calculate weighted trending score
        df['trending_score'] = (
            0.30 * df.get('popularity_norm', 0.5) +
            0.25 * df.get('vote_average_norm', 0.5) +
            0.25 * df.get('vote_count_norm', 0.5) +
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
                'trending_score': round(float(movie['trending_score']), 3),
                'poster_url': movie.get('poster_url', ''),
                'backdrop_url': movie.get('backdrop_url', ''),
                'vote_average': float(movie.get('vote_average', 0)),
                'popularity': float(movie.get('popularity', 0)),
                'overview': movie.get('overview', '')[:150] + '...' if len(movie.get('overview', '')) > 150 else movie.get('overview', ''),
                'release_date': movie.get('release_date', ''),
                'genres': movie.get('genres', [])
            })
        
        return trending_list


class CineMatchEngine:
    """Main engine that orchestrates data and model building"""
    
    def __init__(self):
        self.movies_df = None
        self.recommender = None
        self.trending_predictor = None
        
    def build_dataset(self):
        """Build movie dataset from demo data"""
        print("=== Building CineMatch Dataset ===")
        movies = generate_full_movie_data()
        self.movies_df = pd.DataFrame(movies)
        print(f"Dataset built with {len(self.movies_df)} movies")
        return self.movies_df
    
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
    
    def generate_all_recommendations(self, n: int = 10) -> Dict:
        """Generate recommendations for all movies"""
        if self.recommender is None:
            raise ValueError("Models not built. Call build_models first.")
        
        print("\n=== Generating Recommendations ===")
        all_recommendations = {}
        
        for _, movie in self.movies_df.iterrows():
            try:
                recs = self.recommender.get_recommendations_by_id(movie['id'], n=n)
                if recs:
                    # Add explanations
                    for rec in recs:
                        rec['explanation'] = self.recommender.get_explanation(
                            movie['id'], rec['id']
                        )
                    
                    all_recommendations[str(movie['id'])] = {
                        'movie': {
                            'id': int(movie['id']),
                            'title': movie['title'],
                            'poster_url': movie.get('poster_url', ''),
                            'backdrop_url': movie.get('backdrop_url', ''),
                            'vote_average': float(movie.get('vote_average', 0)),
                            'genres': movie.get('genres', [])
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
                'tagline': movie.get('tagline', ''),
                'poster_path': movie.get('poster_path', ''),
                'poster_url': movie.get('poster_url', ''),
                'backdrop_path': movie.get('backdrop_path', ''),
                'backdrop_url': movie.get('backdrop_url', ''),
                'vote_average': float(movie.get('vote_average', 0)),
                'vote_count': int(movie.get('vote_count', 0)),
                'popularity': float(movie.get('popularity', 0)),
                'release_date': movie.get('release_date', ''),
                'runtime': int(movie.get('runtime', 0)),
                'genres': movie.get('genres', []),
                'keywords': movie.get('keywords', []),
                'cast': movie.get('cast', []),
                'directors': movie.get('directors', []),
                'trailer_key': movie.get('trailer_key'),
                'status': movie.get('status', 'Released')
            })
        
        with open(f"{output_dir}/movies_catalog.json", 'w', encoding='utf-8') as f:
            json.dump(catalog, f, indent=2, ensure_ascii=False)
        print(f"Exported {len(catalog)} movies to movies_catalog.json")
        
        # 2. Export recommendations
        recommendations = self.generate_all_recommendations(n=10)
        with open(f"{output_dir}/recommendations.json", 'w', encoding='utf-8') as f:
            json.dump(recommendations, f, indent=2, ensure_ascii=False)
        print(f"Exported recommendations for {len(recommendations)} movies")
        
        # 3. Export trending movies
        trending = self.trending_predictor.get_trending_movies(n=30)
        with open(f"{output_dir}/trending.json", 'w', encoding='utf-8') as f:
            json.dump(trending, f, indent=2, ensure_ascii=False)
        print(f"Exported {len(trending)} trending movies")
        
        # 4. Export genre mappings
        genres = generate_genres()
        with open(f"{output_dir}/genres.json", 'w', encoding='utf-8') as f:
            json.dump(genres, f, indent=2, ensure_ascii=False)
        print(f"Exported {len(genres)} genres")
        
        # 5. Export mood-based recommendations
        mood_recommendations = self._generate_mood_recommendations()
        with open(f"{output_dir}/mood_recommendations.json", 'w', encoding='utf-8') as f:
            json.dump(mood_recommendations, f, indent=2, ensure_ascii=False)
        print(f"Exported mood recommendations")
        
        # 6. Export personalized recommendations (for demo user)
        personalized = self._generate_personalized_recommendations()
        with open(f"{output_dir}/personalized.json", 'w', encoding='utf-8') as f:
            json.dump(personalized, f, indent=2, ensure_ascii=False)
        print(f"Exported personalized recommendations")
        
        # 7. Export metadata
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
                    keywords=keywords, n=12
                )
                mood_recs[mood] = recs
            except Exception as e:
                print(f"Error generating mood recommendations for {mood}: {e}")
                mood_recs[mood] = []
        
        return mood_recs
    
    def _generate_personalized_recommendations(self) -> Dict:
        """Generate personalized recommendations based on different user profiles"""
        profiles = {
            'sci_fi_fan': {
                'genres': ['Sci-Fi'],
                'keywords': ['space', 'future', 'technology', 'robot', 'alien']
            },
            'action_lover': {
                'genres': ['Action'],
                'keywords': ['explosive', 'fast-paced', 'adventure', 'hero', 'combat']
            },
            'drama_enthusiast': {
                'genres': ['Drama'],
                'keywords': ['character study', 'emotional', 'relationship', 'conflict']
            },
            'comedy_watcher': {
                'genres': ['Comedy'],
                'keywords': ['funny', 'humor', 'satire', 'romantic', 'feel-good']
            },
            'horror_fan': {
                'genres': ['Horror'],
                'keywords': ['scary', 'supernatural', 'thriller', 'dark', 'suspense']
            }
        }
        
        personalized = {}
        for profile, prefs in profiles.items():
            try:
                recs = self.recommender.get_recommendations_by_features(
                    genres=prefs['genres'],
                    keywords=prefs['keywords'],
                    n=10
                )
                personalized[profile] = recs
            except Exception as e:
                print(f"Error generating personalized for {profile}: {e}")
                personalized[profile] = []
        
        return personalized


def main():
    """Main entry point"""
    engine = CineMatchEngine()
    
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

export interface Movie {
  id: number;
  title: string;
  overview: string;
  tagline?: string;
  poster_path: string;
  poster_url: string;
  backdrop_path: string;
  backdrop_url: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  release_date: string;
  runtime: number;
  genres: string[];
  keywords: string[];
  cast: CastMember[];
  directors: string[];
  trailer_key?: string;
  status: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path?: string;
}

export interface Recommendation {
  id: number;
  title: string;
  similarity_score: number;
  poster_url: string;
  backdrop_url: string;
  vote_average: number;
  overview: string;
  release_date: string;
  genres: string[];
  explanation?: string;
}

export interface TrendingMovie {
  id: number;
  title: string;
  trending_score: number;
  poster_url: string;
  backdrop_url: string;
  vote_average: number;
  popularity: number;
  overview: string;
  release_date: string;
  genres: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  picture?: string;
  favoriteGenres: string[];
  watchlist: number[];
  watched: number[];
  ratings: Record<number, number>;
}

export interface ApiKeys {
  tmdb?: string;
  youtube?: string;
  openai?: string;
}

export interface MoodRecommendation {
  [mood: string]: Recommendation[];
}

export interface Genre {
  id: number;
  name: string;
}

export interface M3UChannel {
  id: string;
  name: string;
  logo: string;
  poster: string;
  group: string;
  url: string;
}

export interface M3UPlaylist {
  channels: M3UChannel[];
  movies: M3UChannel[];
  series: M3UChannel[];
  live: M3UChannel[];
}

export interface ContentItem {
  id: string;
  title: string;
  image: string;
  poster: string;
  category: string;
  description?: string;
  year?: string;
  rating?: string;
  duration?: string;
  url?: string;
}

export interface CategorySection {
  title: string;
  data: ContentItem[];
}

export interface M3UConfig {
  url: string;
  name: string;
  lastUpdated?: string;
}

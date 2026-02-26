// Data types matching the backend database schema
export interface IPO {
  id: string;
  company_name: string;
  price_band: string;
  issue_size: string;
  open_date: string;
  close_date: string;
  listing_date: string | null;
  allotment_date: string | null;
  status: "upcoming" | "ongoing" | "closing_today" | "allotment" | "allotted" | "listing_today" | "listed" | "closed";
  subscription_status: string | null;
  exchange: string | null;
  lot_size: number | null;
  estimated_listing: string | null;
  created_at: string;
  updated_at: string;
}

export interface IpoGmpHistory {
  id: string;
  ipo_id: string;
  gmp_value: number;
  date: string;
  trend: "up" | "down" | "stable" | null;
  created_at: string;
}

export interface News {
  id: string;
  title: string;
  summary: string;
  content: string | null;
  category: string;
  author: string;
  publish_date: string;
  image_url: string | null;
  status: "draft" | "published" | "archived";
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  salary_range: string;
  location: string;
  category: string;
  employment_type: "Full-time" | "Part-time" | "Contract" | "Internship" | "Remote";
  apply_link: string;
  description: string | null;
  posted_date: string;
  image_url: string | null;
  video_url: string | null;
  status: "active" | "closed" | "draft";
  created_at: string;
  updated_at: string;
}

export interface Referral {
  id: string;
  user_id: string;
  referral_code: string;
  earnings: number;
  joined_users: number;
  created_at: string;
  updated_at: string;
}

export interface AffiliateLink {
  id: string;
  title: string;
  type: "text" | "banner";
  image_url: string | null;
  target_url: string;
  status: "active" | "inactive";
  show_on_pages: string[];
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  id: string;
  total_ipos: number;
  active_ipos: number;
  total_news: number;
  total_jobs: number;
  total_referrals: number;
  total_earnings: number;
  last_updated: string;
}

export interface Learning {
  id: string;
  title: string;
  description: string | null;
  category: string;
  difficulty_level: "beginner" | "intermediate" | "advanced";
  duration: string | null;
  image_url: string | null;
  video_url: string | null;
  resource_url: string | null;
  instructor: string | null;
  status: "draft" | "published" | "archived";
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  role: "user" | "admin" | "super_admin";
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

// Legacy interfaces for backward compatibility
export interface IPO_Legacy {
  id: string;
  company: string;
  issueSize: string;
  priceBand: string;
  openDate: string;
  closeDate: string;
  listingDate: string;
  allotmentDate: string;
  status: "upcoming" | "ongoing" | "closing_today" | "allotment" | "allotted" | "listing_today" | "listed" | "closed";
  subscriptionStatus: string;
  gmp: number;
  yesterdayGmp: number;
  estimatedListing: string;
  lotSize: number;
  exchange: string;
}

export interface NewsItem_Legacy {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  date: string;
  image: string;
  videoUrl: string;
  author: string;
}

export interface Job_Legacy {
  id: string;
  title: string;
  company: string;
  location: string;
  category: string;
  type: string;
  salary: string;
  postedDate: string;
  applyLink: string;
  description: string;
  imageUrl: string | null;
  videoUrl: string | null;
}

export interface Learning_Legacy {
  id: string;
  title: string;
  description: string;
  category: string;
  difficultyLevel: string;
  duration: string;
  imageUrl: string | null;
  videoUrl: string | null;
  resourceUrl: string | null;
  instructor: string;
  status: string;
}

export interface AffiliateLink_Legacy {
  id: string;
  text: string;
  url: string;
  type: "text" | "banner";
  imageUrl?: string;
  showOnPages: string[];
}

export interface MarketTicker_Legacy {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdated: string;
}

export interface MarketTicker {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdated: string;
}

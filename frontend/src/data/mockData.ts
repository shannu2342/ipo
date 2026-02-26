// Mock data for the entire finance platform

export interface IPO {
  id: string;
  company: string;
  issueSize: string;
  priceBand: string;
  openDate: string;
  closeDate: string;
  listingDate: string;
  status: "upcoming" | "ongoing" | "closed";
  subscriptionStatus: string;
  gmp: number;
  yesterdayGmp: number;
  estimatedListing: string;
  lotSize: number;
  exchange: string;
}

export interface NewsItem {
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

export interface Job {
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
  imageUrl: string;
  videoUrl: string;
}

export interface AffiliateLink {
  id: string;
  text: string;
  url: string;
  type: "text" | "banner";
  imageUrl?: string;
  showOnPages: string[]; // Array of page names where this link should be shown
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

export const marketTickerData: MarketTicker[] = [
  {
    id: "1",
    symbol: "BSE:SENSEX",
    name: "Sensex",
    price: 73500.25,
    change: 150.75,
    changePercent: 0.21,
    lastUpdated: new Date().toISOString()
  },
  {
    id: "2", 
    symbol: "NSE:NIFTY",
    name: "Nifty 50",
    price: 22450.80,
    change: 85.40,
    changePercent: 0.38,
    lastUpdated: new Date().toISOString()
  },
  {
    id: "3",
    symbol: "NSE:BANKNIFTY", 
    name: "Bank Nifty",
    price: 48250.60,
    change: 125.30,
    changePercent: 0.26,
    lastUpdated: new Date().toISOString()
  },
  {
    id: "4",
    symbol: "FX_IDC:USDINR",
    name: "USD/INR", 
    price: 87.45,
    change: 0.15,
    changePercent: 0.17,
    lastUpdated: new Date().toISOString()
  },
  {
    id: "5",
    symbol: "TVC:GOLD",
    name: "Gold (Global)",
    price: 2380.50,
    change: 12.80,
    changePercent: 0.54,
    lastUpdated: new Date().toISOString()
  },
  {
    id: "6",
    symbol: "TVC:USOIL",
    name: "Crude Oil (Global)",
    price: 78.25,
    change: -1.45,
    changePercent: -1.82,
    lastUpdated: new Date().toISOString()
  }
];

export const ipoData: IPO[] = [
  {
    id: "1",
    company: "Nexon Fintech Ltd",
    issueSize: "₹1,200 Cr",
    priceBand: "₹320 - ₹340",
    openDate: "Feb 12, 2026",
    closeDate: "Feb 14, 2026",
    listingDate: "Feb 19, 2026",
    status: "upcoming",
    subscriptionStatus: "-",
    gmp: 85,
    yesterdayGmp: 78,
    estimatedListing: "₹425",
    lotSize: 44,
    exchange: "NSE, BSE",
  },
  {
    id: "2",
    company: "SolarEdge Power Solutions",
    issueSize: "₹850 Cr",
    priceBand: "₹180 - ₹195",
    openDate: "Feb 10, 2026",
    closeDate: "Feb 12, 2026",
    listingDate: "Feb 17, 2026",
    status: "ongoing",
    subscriptionStatus: "4.2x",
    gmp: 42,
    yesterdayGmp: 38,
    estimatedListing: "₹237",
    lotSize: 76,
    exchange: "NSE, BSE",
  },
  {
    id: "3",
    company: "Bharat Digital Services",
    issueSize: "₹2,100 Cr",
    priceBand: "₹450 - ₹480",
    openDate: "Feb 8, 2026",
    closeDate: "Feb 10, 2026",
    listingDate: "Feb 14, 2026",
    status: "ongoing",
    subscriptionStatus: "12.8x",
    gmp: 120,
    yesterdayGmp: 105,
    estimatedListing: "₹600",
    lotSize: 31,
    exchange: "NSE",
  },
  {
    id: "4",
    company: "AquaPure Technologies",
    issueSize: "₹550 Cr",
    priceBand: "₹120 - ₹130",
    openDate: "Feb 3, 2026",
    closeDate: "Feb 5, 2026",
    listingDate: "Feb 10, 2026",
    status: "closed",
    subscriptionStatus: "28.5x",
    gmp: 65,
    yesterdayGmp: 60,
    estimatedListing: "₹195",
    lotSize: 115,
    exchange: "NSE, BSE",
  },
  {
    id: "5",
    company: "MetroLink Logistics",
    issueSize: "₹1,500 Cr",
    priceBand: "₹275 - ₹290",
    openDate: "Jan 28, 2026",
    closeDate: "Jan 30, 2026",
    listingDate: "Feb 4, 2026",
    status: "closed",
    subscriptionStatus: "7.3x",
    gmp: 30,
    yesterdayGmp: 35,
    estimatedListing: "₹320",
    lotSize: 51,
    exchange: "BSE",
  },
  {
    id: "6",
    company: "CloudVault AI",
    issueSize: "₹3,200 Cr",
    priceBand: "₹520 - ₹550",
    openDate: "Feb 18, 2026",
    closeDate: "Feb 20, 2026",
    listingDate: "Feb 25, 2026",
    status: "upcoming",
    subscriptionStatus: "-",
    gmp: 150,
    yesterdayGmp: 140,
    estimatedListing: "₹700",
    lotSize: 27,
    exchange: "NSE, BSE",
  },
];

export const newsData: NewsItem[] = [
  {
    id: "1",
    title: "Sensex Surges 600 Points as IT Stocks Rally on Strong Q3 Results",
    summary: "Indian benchmark indices rallied sharply on Monday driven by strong buying in IT and banking stocks after impressive quarterly earnings reports.",
    content: "",
    category: "Markets",
    date: "Feb 10, 2026",
    image: "https://images.unsplash.com/photo-1611974282153-4b8b8b4c5d3?w=400&h=300&fit=crop",
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    author: "Priya Sharma",
  },
  {
    id: "2",
    title: "RBI Holds Repo Rate Steady at 6.25%, Signals Easing Ahead",
    summary: "The Reserve Bank of India kept the repo rate unchanged in its latest monetary policy meeting but hinted at potential rate cuts in the coming quarters.",
    content: "",
    category: "Economy",
    date: "Feb 9, 2026",
    image: "https://images.unsplash.com/photo-1573497019940-1c3c8b163cf?w=400&h=300&fit=crop",
    videoUrl: "",
    author: "Rajesh Kumar",
  },
  {
    id: "3",
    title: "New IPO Regulations: SEBI Introduces Tighter Listing Norms",
    summary: "SEBI has announced new regulatory changes for IPO listings aimed at protecting retail investors and improving market transparency.",
    content: "",
    category: "IPO",
    date: "Feb 8, 2026",
    image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop",
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    author: "Anita Desai",
  },
  {
    id: "4",
    title: "Gold Prices Hit All-Time High of ₹82,000 Per 10 Grams",
    summary: "Gold prices surged to record levels amid global uncertainty and increased demand from central banks worldwide.",
    content: "",
    category: "Commodities",
    date: "Feb 7, 2026",
    image: "https://images.unsplash.com/photo-15447832185-0e5e1a0c9e7?w=400&h=300&fit=crop",
    videoUrl: "",
    author: "Amit Patel",
  },
  {
    id: "5",
    title: "India's GDP Growth Projected at 7.2% for FY2026",
    summary: "India maintains its position as the fastest-growing major economy with robust domestic consumption and investment driving growth.",
    content: "",
    category: "Economy",
    date: "Feb 6, 2026",
    image: "https://images.unsplash.com/photo-1466692433421-4d4274dce30?w=400&h=300&fit=crop",
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    author: "Sanjay Kumar",
  },
  {
    id: "6",
    title: "Tech Startups Raise $4.8 Billion in January 2026",
    summary: "Indian tech startups witnessed a strong start to 2026 with record fundraising across fintech, edtech, and healthtech sectors.",
    content: "",
    category: "Startups",
    date: "Feb 5, 2026",
    image: "https://images.unsplash.com/photo-1552627443-5e8d3f2a3a5?w=400&h=300&fit=crop",
    videoUrl: "",
    author: "Neha Gupta",
  },
];

export const jobsData: Job[] = [
  {
    id: "1",
    title: "Senior Financial Analyst",
    company: "HDFC Securities",
    location: "Mumbai",
    category: "Finance",
    type: "Full-time",
    salary: "₹12-18 LPA",
    postedDate: "Feb 8, 2026",
    applyLink: "#",
    description: "Analyze financial data, prepare reports, and provide investment recommendations.",
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop",
    videoUrl: "",
  },
  {
    id: "2",
    title: "Backend Developer – Fintech",
    company: "Razorpay",
    location: "Bangalore",
    category: "IT",
    type: "Full-time",
    salary: "₹18-28 LPA",
    postedDate: "Feb 7, 2026",
    applyLink: "#",
    description: "Build scalable payment infrastructure using Node.js and microservices.",
    imageUrl: "",
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
  {
    id: "3",
    title: "Risk Management Associate",
    company: "ICICI Bank",
    location: "Delhi",
    category: "Banking",
    type: "Full-time",
    salary: "₹8-12 LPA",
    postedDate: "Feb 6, 2026",
    applyLink: "#",
    description: "Assess and manage financial risks across lending and investment portfolios.",
    imageUrl: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop",
    videoUrl: "",
  },
  {
    id: "4",
    title: "Stock Market Research Intern",
    company: "Zerodha",
    location: "Remote",
    category: "Stock Market",
    type: "Internship",
    salary: "₹15,000/month",
    postedDate: "Feb 5, 2026",
    applyLink: "#",
    description: "Research market trends, prepare equity reports, and assist senior analysts.",
    imageUrl: "",
    videoUrl: "",
  },
  {
    id: "5",
    title: "Data Analyst – Corporate Finance",
    company: "Infosys BPM",
    location: "Hyderabad",
    category: "Corporate",
    type: "Full-time",
    salary: "₹10-15 LPA",
    postedDate: "Feb 4, 2026",
    applyLink: "#",
    description: "Leverage data analytics to drive corporate financial strategies and reporting.",
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop",
    videoUrl: "",
  },
];

export const affiliateLinks: AffiliateLink[] = [
  { id: "1", text: "Open Demat Account – Zerodha", url: "#", type: "text", showOnPages: ["home"] },
  { id: "2", text: "Best Mutual Funds 2026 – Groww", url: "#", type: "text", showOnPages: ["home"] },
  { id: "3", text: "Free Trading – Angel One", url: "#", type: "text", showOnPages: ["home"] },
  { id: "4", text: "Insurance Plans from ₹500/mo – PolicyBazaar", url: "#", type: "text", showOnPages: ["home"] },
  { id: "5", text: "Credit Cards – Compare & Apply – BankBazaar", url: "#", type: "text", showOnPages: ["home"] },
  { id: "6", text: "SIP Starting ₹100 – Paytm Money", url: "#", type: "text", showOnPages: ["home"] },
];

export const newsCategories = ["All", "Markets", "Economy", "IPO", "Commodities", "Startups", "Corporate"];
export const jobCategories = ["All", "Finance", "IT", "Banking", "Stock Market", "Corporate"];
export const jobLocations = ["All", "Mumbai", "Bangalore", "Delhi", "Hyderabad", "Remote"];

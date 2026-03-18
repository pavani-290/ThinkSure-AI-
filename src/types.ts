export interface AnalysisResult {
  id?: string;
  trustScore: number;
  status: string;
  breakdown: {
    visual: number;
    review: number;
    seller: number;
    price: number;
  };
  redFlags: string[];
  positives: string[];
  insights: string;
  recommendation: string;
  sentiment: {
    positive: number;
    negative: number;
    neutral: number;
  };
  agentDetails?: {
    visual?: {
      colorAnalysis: string;
      fontConsistency: string;
      packagingQuality: string;
    };
    review?: {
      grammarCheck: string;
      timingAnalysis: string;
      lengthInsights: string;
    };
    seller?: {
      responseTime: string;
      returnPolicy: string;
      categories: string[];
    };
  };
  productName?: string;
  productUrl?: string;
  barcode?: string;
  image?: string;
  authenticImageUrl?: string;
  category?: string;
  createdAt?: string;
}

export interface ProductInput {
  productName: string;
  price: string;
  reviews: string[];
  image: string;
  sellerInfo: string;
  category: string;
  productUrl?: string;
  barcode?: string;
}

export interface ChatMessage {
  id: string;
  uid: string;
  text: string;
  image?: string;
  createdAt: any;
}

export interface PricePoint {
  price: number;
  date: string;
}

export type Category = 
  | 'Electronics'
  | 'Fashion'
  | 'Cosmetics'
  | 'Home & Garden'
  | 'Toys'
  | 'Sports'
  | 'Automotive'
  | 'Health'
  | 'Other';

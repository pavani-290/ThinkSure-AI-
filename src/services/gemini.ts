import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ProductInput, AnalysisResult, PricePoint } from "../types";

// The platform injects GEMINI_API_KEY into process.env for the frontend
const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not available in the environment.");
  }
  return new GoogleGenAI({ apiKey });
};

export async function analyzeProduct(input: ProductInput): Promise<AnalysisResult & { priceHistory: PricePoint[] }> {
  const ai = getAI();
  
  // Fetch Authentic Product Image & General Info
  const generalTask = async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Find the official, high-quality product image URL for ${input.productName} ${input.barcode ? `(Barcode: ${input.barcode})` : ''}. 
      Also provide the typical market price in Indian Rupees (₹) for this product in India.
      Return as JSON with 'authenticImageUrl' and 'marketPrice'.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            authenticImageUrl: { type: Type.STRING },
            marketPrice: { type: Type.NUMBER }
          },
          required: ["authenticImageUrl", "marketPrice"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  };

  // Visual Analysis
  const visualTask = async (authenticImageUrl: string) => {
    if (!input.image) return { 
      score: 70, 
      issues: ["No image provided for visual inspection"], 
      positives: [],
      details: { colorAnalysis: "N/A", fontConsistency: "N/A", packagingQuality: "N/A" }
    };
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: `You are the VisualInspector Agent for ThinkSure AI. Compare the user's uploaded image with the known authentic version of ${input.productName}. 
            Authentic Reference: ${authenticImageUrl}
            
            Your task is to identify if the product is REAL or FAKE based on visual cues.
            - Detect subtle color variations in logos and packaging (e.g., "The red is slightly more orange than official branding").
            - Check font consistency and accuracy in product text (e.g., "The 'e' in the brand name uses a different font weight").
            - Check packaging quality (blurry text, cheap materials, misaligned seals).
            
            Provide a trust score (0-100).
            Provide a detailed list of 'issues' if fake, or 'positives' if real. 
            Provide specific findings for 'colorAnalysis', 'fontConsistency', and 'packagingQuality'.` },
            { inlineData: { mimeType: "image/jpeg", data: input.image.split(',')[1] || input.image } }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            issues: { type: Type.ARRAY, items: { type: Type.STRING } },
            positives: { type: Type.ARRAY, items: { type: Type.STRING } },
            details: {
              type: Type.OBJECT,
              properties: {
                colorAnalysis: { type: Type.STRING },
                fontConsistency: { type: Type.STRING },
                packagingQuality: { type: Type.STRING }
              },
              required: ["colorAnalysis", "fontConsistency", "packagingQuality"]
            }
          },
          required: ["score", "issues", "positives", "details"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  };

  // Review Analysis
  const reviewTask = async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are the ReviewAnalyzer Agent for ThinkSure AI. Analyze these reviews for ${input.productName} (${input.category}): ${input.reviews.join(' | ')}. 
      
      Your task is to detect if reviews are genuine or manipulated.
      - Analyze review length (bot reviews are often too short or suspiciously long).
      - Check grammar and linguistic nuance (fake reviews often have unnatural phrasing or excessive exclamation marks).
      - Consider the timing of reviews (e.g., "All positive reviews were posted within the same 2-hour window").
      - Identify bot-like patterns (repetitive phrasing, generic praise).
      
      Return a trust score (0-100) and detailed 'insights' explaining your judgment.
      Provide specific findings for 'grammarCheck', 'timingAnalysis', and 'lengthInsights'.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            insights: { type: Type.STRING },
            details: {
              type: Type.OBJECT,
              properties: {
                grammarCheck: { type: Type.STRING },
                timingAnalysis: { type: Type.STRING },
                lengthInsights: { type: Type.STRING }
              },
              required: ["grammarCheck", "timingAnalysis", "lengthInsights"]
            },
            sentiment: { 
              type: Type.OBJECT, 
              properties: { 
                positive: { type: Type.NUMBER }, 
                negative: { type: Type.NUMBER }, 
                neutral: { type: Type.NUMBER } 
              } 
            }
          },
          required: ["score", "insights", "details", "sentiment"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  };

  // Seller Verification
  const sellerTask = async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are the SellerVerifier Agent for ThinkSure AI. Evaluate this seller: ${input.sellerInfo} ${input.productUrl ? `(Product Link: ${input.productUrl})` : ''}. 
      
      Your task is to determine if the seller is trustworthy.
      - Check for account age and rating history.
      - Estimate 'responseTime' (e.g., "Usually responds within 4 hours").
      - Identify 'returnPolicy' (e.g., "Strict 7-day return policy").
      - List 'categories' they commonly sell (e.g., ["Electronics", "Accessories"]).
      - Identify if the seller is an authorized dealer or a random third-party.
      
      Return a trust score (0-100) and 'details' explaining the reasoning behind the score.
      Provide specific findings for 'responseTime', 'returnPolicy', and 'categories'.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            details: { type: Type.STRING },
            verification: {
              type: Type.OBJECT,
              properties: {
                responseTime: { type: Type.STRING },
                returnPolicy: { type: Type.STRING },
                categories: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["responseTime", "returnPolicy", "categories"]
            }
          },
          required: ["score", "details", "verification"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  };

  // Price Fairness & History
  const priceTask = async (marketPrice: number) => {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are the PriceChecker Agent for ThinkSure AI. Analyze the user's price ₹${input.price} for ${input.productName}. 
      The typical market price in India is ₹${marketPrice}.
      
      Your task is to detect price-based fraud.
      - If the price is >40% below market, it's a high risk of being a counterfeit or a scam.
      - If the price is significantly higher, it might be an overpriced fake or a scalper.
      - Generate a realistic 30-day price history (30 points) for this product in India (₹).
      
      Return a trust score (0-100) and the price history array.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            history: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT,
                properties: {
                  price: { type: Type.NUMBER },
                  date: { type: Type.STRING }
                },
                required: ["price", "date"]
              } 
            }
          },
          required: ["score", "history"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  };

  // Run initial general task to get market price and authentic image
  const generalData = await generalTask();

  // Run all agents in parallel
  const [visual, review, seller, priceData] = await Promise.all([
    visualTask(generalData.authenticImageUrl),
    reviewTask(),
    sellerTask(),
    priceTask(generalData.marketPrice)
  ]);

  // TrustAggregator Logic
  const trustScore = Math.round(
    (visual.score * 0.35) +
    (review.score * 0.25) +
    (seller.score * 0.20) +
    (priceData.score * 0.20)
  );

  let status = "High Risk";
  if (trustScore >= 80) status = "Safe to Buy";
  else if (trustScore >= 50) status = "Caution";

  const redFlags = [
    ...(visual.issues || []),
    ...(review.score < 60 ? ["Suspicious review patterns detected"] : []),
    ...(seller.score < 50 ? ["Low seller trust rating"] : []),
    ...(priceData.score < 50 ? ["Price significantly deviates from Indian market average (₹)"] : [])
  ];

  const positives = [
    ...(visual.positives || []),
    ...(review.score > 80 ? ["High volume of authentic positive reviews"] : []),
    ...(seller.score > 80 ? ["Verified veteran seller"] : [])
  ];

  return {
    trustScore,
    status,
    breakdown: {
      visual: visual.score,
      review: review.score,
      seller: seller.score,
      price: priceData.score
    },
    redFlags,
    positives,
    insights: review.insights || "Analysis complete.",
    recommendation: trustScore >= 80 ? "This product appears authentic. Proceed with confidence." : 
                    trustScore >= 50 ? "Exercise caution. Some indicators are suspicious." : 
                    "High risk of counterfeit or scam. Avoid this listing.",
    sentiment: review.sentiment,
    agentDetails: {
      visual: visual.details,
      review: review.details,
      seller: {
        responseTime: seller.verification.responseTime,
        returnPolicy: seller.verification.returnPolicy,
        categories: seller.verification.categories
      }
    },
    productName: input.productName,
    productUrl: input.productUrl,
    barcode: input.barcode,
    image: input.image,
    authenticImageUrl: generalData.authenticImageUrl,
    category: input.category,
    priceHistory: priceData.history
  };
}

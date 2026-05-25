export type AppTab = "home" | "playfair" | "rsa";

export type CryptoAlgorithm = "playfair" | "rsa";

export type DataType = "password" | "message";

export interface PasswordAnalysis {
  rating: number; // 1 to 5 stars
  feedback: string;
  suggestions: string[];
}

export interface ChatMessage {
  id: string;
  type: "user" | "bot";
  text: string;
  timestamp: Date;
  attachment?: {
    name: string;
    size: string;
    type: string;
    textPreview?: string;
  };
}

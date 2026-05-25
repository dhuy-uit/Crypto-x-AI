import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API Routes
// 1. Password security analysis
app.post("/api/gemini/analyze-password", async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ error: "Password is required" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Hãy đóng vai một chuyên gia bảo mật xuất sắc. Hãy đánh giá độ an toàn của mật khẩu sau đây: "${password}". 
Bạn hãy phân tích điểm mạnh, điểm yếu, nguy cơ từ tấn công Brute force hoặc Dictionary, chấm điểm bảo mật từ 1 đến 5 sao, và đưa ra 3-4 mật khẩu đề xuất cực kỳ mạnh dựa trên các cụm từ dễ nhớ nhưng viết cách điệu (ví dụ dùng ký tự đặc biệt, viết hoa xen kẽ, số hóa các chữ cái hao hao).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rating: {
              type: Type.INTEGER,
              description: "Điểm đánh giá độ an toàn của mật khẩu, thang điểm từ 1 đến 5 sao.",
            },
            feedback: {
              type: Type.STRING,
              description: "Nhận xét chi tiết về cấu trúc mật khẩu (mạnh, yếu, độ dài, các loại ký tự đang thiếu, khả năng bị phá mã).",
            },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
              },
              description: "Danh sách 3-4 mẫu mật khẩu đề xuất thay thế mạnh vượt trội.",
            },
          },
          required: ["rating", "feedback", "suggestions"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini API");
    }

    const data = JSON.parse(text);
    return res.json(data);
  } catch (error: any) {
    console.error("Error analyzing password:", error);
    return res.status(500).json({
      error: "Không thể phân tích mật khẩu. Vui lòng kiểm tra cấu hình GEMINI_API_KEY.",
      details: error.message,
    });
  }
});

// 1.5. Key security analysis
app.post("/api/gemini/analyze-key", async (req, res) => {
  try {
    const { publicKey, bitLength, exponent } = req.body;
    if (!publicKey) {
      return res.status(400).json({ error: "Public key is required" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Hãy đóng vai một chuyên gia mật mã và an toàn thông tin hàng đầu thế giới. Bạn hãy nhận định và phân tích độ bảo mật của khóa công khai RSA sau đây:
"${publicKey}"

Thông số kỹ thuật đi kèm (do bên client-side phân tích được):
- Độ dài Modulus (Bit Length): ước tính khoảng ${bitLength || "chưa xác định"} bits
- Số mũ Exponent (e): ${exponent || "chưa xác định"}

Hãy đưa ra nhận định cụ thể:
1. Độ dài khóa này có an toàn ở thời điểm hiện tại (năm 2026 trở đi) trước các phương pháp siêu máy tính hoặc điện toán đám mây hay không?
2. Có nguy cơ bị phân tách đa thức số (Integer Factorization) nhờ thuật toán như GNFS không?
3. Các khuyến nghị nâng cấp độ dài khóa an toàn tối thiểu (ví dụ khuyên dùng 2048-bit hoặc 4096-bit).
Hãy giải thích ngắn gọn, chuyên nghiệp bằng Tiếng Việt.`,
    });

    return res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("Error analyzing key:", error);
    return res.status(500).json({
      error: "Không thể phân tích khóa công khai.",
      details: error.message,
    });
  }
});

// 2. Cryptographic Chat with drag & drop uploads (PDF, Docx, Images)
app.post("/api/gemini/chat-message", async (req, res) => {
  try {
    const { message, imageData, fileText, algorithm } = req.body;

    const parts: any[] = [];

    // Add document context if provided
    if (fileText) {
      parts.push({
        text: `[NỘI DUNG TỪ TÀI LIỆU ĐÍNH KÈM CỦA NGƯỜI DÙNG]:\n${fileText}\n\n`,
      });
    }

    // Add image inline data if provided
    if (imageData && imageData.base64 && imageData.mimeType) {
      parts.push({
        inlineData: {
          data: imageData.base64,
          mimeType: imageData.mimeType,
        },
      });
    }

    // Main user request
    const mainPrompt = `Hãy đóng vai một chuyên gia giải mật thiết học và an toàn thông tin hàng đầu. 
Người dùng muốn nhờ bạn hỗ trợ về thông điệp mã hóa bằng thuật toán ${algorithm || "Playfair/RSA"}.
Tin nhắn của họ là: "${message || "Giải thích nội dung đính kèm"}"

Yêu cầu trợ giúp:
1. Trả lời một cách khoa học, sắc sảo và cuốn hút theo phong cách Gemini.
2. Nếu họ tải ảnh, PDF hoặc văn bản chứa bản rõ hoặc bản mã, hãy giúp họ phân tích cấu trúc, nhận diện bảng chữ cái hoặc đưa ra giải pháp bảo mật thích hợp.
3. Giải thích ngắn gọn cơ chế hoạt động, độ thám mã của thuật toán liên quan để giáo dục người dùng.
4. Trả lời thuần thục bằng Tiếng Việt.`;

    parts.push({ text: mainPrompt });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts },
    });

    const responseText = response.text || "Xin lỗi, tôi gặp lỗi khi xử trị văn bản.";
    return res.json({ response: responseText });
  } catch (error: any) {
    console.error("Error in gemini chat message:", error);
    return res.status(500).json({
      error: "Không thể nhận phản hồi từ AI Assistant.",
      details: error.message,
    });
  }
});

// Setup Vite Dev server / static production build
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();

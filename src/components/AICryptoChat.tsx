import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { ChatMessage } from "../types";
import { 
  Send, 
  Paperclip, 
  Trash2, 
  X, 
  FileText, 
  Image as ImageIcon, 
  Activity, 
  ShieldCheck,
  Cpu
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AICryptoChatProps {
  theme: "dark" | "light";
}

export default function AICryptoChat({ theme }: AICryptoChatProps) {
  const isDark = theme === "dark";
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-msg",
      type: "bot",
      text: "Xin chào! Tôi là Trợ Lý Mật Mã Học nâng cấp bởi Gemini. Hãy gửi mật thư, mật mã Playfair, khối RSA Hex hoặc kéo thả các tệp PDF/Hình ảnh chứa văn bản cần phân tích vào đây để tôi thám mã hoặc đề xuất phương thức mã hóa an toàn nhất giúp bạn. Bạn có thể kéo thả tệp bất cứ lúc nào!",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  
  // File attachments state
  const [attachedFile, setAttachedFile] = useState<{
    name: string;
    size: string;
    type: string;
    base64Data?: string; // For images
    textData?: string;   // For documents
  } | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Helper unit formatting
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  // Process selected file
  const processFile = (file: File) => {
    if (!file) return;

    const fileType = file.type;
    const name = file.name;
    const size = formatFileSize(file.size);

    if (fileType.startsWith("image/")) {
      // Read as base64 for vision support
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result?.toString().split(",")[1];
        setAttachedFile({
          name,
          size,
          type: "image",
          base64Data: base64,
        });
      };
      reader.readAsDataURL(file);
    } else {
      // Read as text
      const reader = new FileReader();
      reader.onload = () => {
        const text = reader.result?.toString() || "";
        setAttachedFile({
          name,
          size,
          type: "document",
          textData: text.slice(0, 15000), // Cap at 15k characters
        });
      };
      reader.readAsText(file);
    }
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim() && !attachedFile) return;

    const userMsgText = inputValue;
    const curFile = attachedFile;

    // Append user message
    const userMsgId = Date.now().toString();
    const newUserMsg: ChatMessage = {
      id: userMsgId,
      type: "user",
      text: userMsgText || `[Tệp đính kèm: ${curFile?.name}]`,
      timestamp: new Date(),
      attachment: curFile ? {
        name: curFile.name,
        size: curFile.size,
        type: curFile.type,
        textPreview: curFile.textData?.slice(0, 200),
      } : undefined,
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setInputValue("");
    setAttachedFile(null);
    setLoading(true);

    // Scroll to bottom
    setTimeout(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
      }
    }, 100);

    try {
      // Prepare payload
      const payload: any = {
        message: userMsgText,
        algorithm: "Playfair Hoặc RSA",
      };

      if (curFile) {
        if (curFile.type === "image" && curFile.base64Data) {
          payload.imageData = {
            base64: curFile.base64Data,
            mimeType: "image/png", // default to png
          };
        } else if (curFile.type === "document" && curFile.textData) {
          payload.fileText = curFile.textData;
        }
      }

      const res = await fetch("/api/gemini/chat-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.details || err.error || "Lỗi mạng");
      }

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          type: "bot",
          text: data.response,
          timestamp: new Date(),
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          type: "bot",
          text: `⚠️ Đã gặp sự cố hệ thống khi truy vấn dịch vụ. Lỗi: ${err.message}`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
        }
      }, 100);
    }
  };

  return (
    <div 
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`w-full relative rounded-2xl p-6 min-h-[460px] flex flex-col justify-between transition-all duration-300 ${
        isDragging ? "ring-2 ring-blue-500 scale-[0.99] bg-blue-950/20" : ""
      } ${
        isDark ? "glass-panel" : "bg-white/90 border border-zinc-200 shadow-sm backdrop-blur-md"
      }`}
    >
      {/* Light Rays ambient glowing */}
      <div className="absolute top-0 left-1/3 w-64 h-64 rounded-full filter blur-[100px] opacity-10 bg-gradient-to-tr from-purple-500 to-indigo-500 pointer-events-none" />

      {/* Top Title Bar */}
      <div className="flex items-center justify-between border-b pb-4 mb-4 border-zinc-200/10">
        <div className="flex items-center gap-2.5">
          <div className="h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse" />
          <div>
            <span className={`text-xs font-mono uppercase tracking-widest block ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
              Trợ Lý Thám Mã &amp; Phân Tích Thông Điệp
            </span>
            <span className="text-[10px] text-zinc-500 font-mono">
              Hỗ trợ Kéo thả PDF / Docx / Ảnh
            </span>
          </div>
        </div>

        <button 
          onClick={() => {
            setMessages([
              {
                id: "welcome-msg",
                type: "bot",
                text: "Tôi đã sẵn sàng nhận phiên thảo luận mật mã mới từ bạn.",
                timestamp: new Date(),
              }
            ]);
            setAttachedFile(null);
          }}
          className={`p-1.5 rounded-lg border text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer ${
            isDark ? "border-zinc-800" : "border-zinc-200 hover:bg-zinc-50"
          }`}
          title="Xóa cuộc trò chuyện"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Messages Scroll Panel */}
      <div 
        ref={scrollContainerRef}
        className="flex-grow overflow-y-auto max-h-[360px] space-y-4 pr-1 scroll-smooth mb-4"
      >
        {messages.map((message) => {
          const isUser = message.type === "user";
          return (
            <div 
              key={message.id}
              className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                isUser 
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none shadow-md shadow-blue-500/5"
                  : isDark
                    ? "bg-zinc-900/80 border border-zinc-800 text-zinc-200 rounded-tl-none"
                    : "bg-zinc-100 border border-zinc-200 text-zinc-800 rounded-tl-none shadow-sm"
              }`}>
                {/* Metadata details (if there is an attachment) */}
                {message.attachment && (
                  <div className={`mb-2 p-2 rounded-lg text-[11px] flex items-center gap-1.5 ${
                    isUser ? "bg-black/20 text-blue-200" : "bg-zinc-950/40 text-blue-400"
                  }`}>
                    {message.attachment.type === "image" ? (
                      <ImageIcon className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <FileText className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span className="truncate max-w-[150px] font-semibold">{message.attachment.name}</span>
                    <span className="opacity-60">({message.attachment.size})</span>
                  </div>
                )}

                <p className="whitespace-pre-wrap select-text">{message.text}</p>
                <span className={`block text-[9px] mt-1.5 text-right font-mono ${
                  isUser ? "text-blue-200" : "text-zinc-500"
                }`}>
                  {message.timestamp.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                </span>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className={`rounded-2xl px-4 py-3.5 rounded-tl-none flex items-center gap-2 ${
              isDark ? "bg-zinc-900/60 text-zinc-400" : "bg-zinc-100 border border-zinc-200 text-zinc-500"
            }`}>
              <div className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
              <span className="text-[11px] font-mono leading-none">Gemini đang nghiên cứu mật mã...</span>
            </div>
          </div>
        )}
      </div>

      {/* Attachments & input area */}
      <div className="space-y-3">
        {/* Attachment preview bar */}
        {attachedFile && (
          <div className="flex items-center justify-between p-2.5 rounded-xl border border-blue-500/20 bg-blue-500/5">
            <div className="flex items-center gap-2 text-xs">
              {attachedFile.type === "image" ? (
                <ImageIcon className="h-4 w-4 text-blue-400" />
              ) : (
                <FileText className="h-4 w-4 text-blue-400" />
              )}
              <div>
                <p className={`font-medium ${isDark ? "text-zinc-200" : "text-zinc-800"}`}>{attachedFile.name}</p>
                <p className="text-[10px] text-zinc-500">{attachedFile.size} - Hợp chuẩn phân tích</p>
              </div>
            </div>
            <button 
              onClick={() => setAttachedFile(null)}
              className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Input Textbox & Trigger */}
        <div className="relative flex items-center">
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
            accept="image/*,text/*,application/pdf"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`absolute left-3.5 p-1.5 rounded-lg border hover:scale-105 active:scale-95 transition-all text-zinc-400 hover:text-blue-400 cursor-pointer ${
              isDark ? "border-zinc-800" : "border-zinc-200 hover:bg-zinc-50"
            }`}
            title="Đính kèm tệp tin"
          >
            <Paperclip className="h-4 w-4" />
          </button>
          
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Hỏi đáp về Playfair/RSA, hoặc đề xuất thông điệp thám mã..."
            className={`w-full py-3.5 pl-12 pr-12 rounded-xl text-xs sm:text-sm glass-input font-medium ${
              !isDark && "bg-zinc-50 border-zinc-300 text-zinc-900 focus:bg-white"
            }`}
          />

          <button
            onClick={handleSend}
            disabled={!inputValue.trim() && !attachedFile}
            className="absolute right-3 p-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white shrink-0 cursor-pointer hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none"
            id="chat-send-btn"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Drag & Drop Overlay Info */}
        {isDragging && (
          <div className="absolute inset-0 bg-blue-950/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-blue-400 gap-2 z-10 pointer-events-none">
            <Cpu className="h-10 w-10 text-blue-400 animate-float" />
            <h4 className="font-display font-semibold text-lg text-white">Thả tệp mật thư vào đây</h4>
            <p className="text-zinc-400 text-xs">Mô hình Gemini sẽ ngay lập tức tổng đắc và đưa nội dung tệp vào phiên thám mã!</p>
          </div>
        )}
      </div>
    </div>
  );
}

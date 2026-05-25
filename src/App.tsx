import { useState, useEffect } from "react";
import { AppTab, CryptoAlgorithm, DataType } from "./types";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomeHero from "./components/HomeHero";
import PlayfairSection from "./components/PlayfairSection";
import RSASection from "./components/RSASection";
import AICryptoChat from "./components/AICryptoChat";
import { 
  KeyRound, 
  MessageSquareCode, 
  ShieldCheck, 
  Sparkles, 
  ArrowRightLeft, 
  Unlock, 
  Lock, 
  Tv, 
  Laptop
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [dataType, setDataType] = useState<DataType>("message");

  // Keep a local storage sync for premium feeling
  useEffect(() => {
    const savedTheme = localStorage.getItem("nexus-theme") as "dark" | "light" | null;
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("nexus-theme", nextTheme);
  };

  const isDark = theme === "dark";

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 relative flex flex-col justify-between overflow-x-hidden ${
      isDark ? "bg-[#000000] text-zinc-100" : "bg-[#f8f9fa] text-zinc-900"
    }`}>
      
      {/* =======================================================
          BACKGROUND DESIGN PRINCIPLES (Light-Rays & Glow)
         ======================================================= */}
      
      {/* 1. Vertical light rays layout */}
      <div className="absolute inset-x-0 top-0 h-full pointer-events-none z-0 overflow-hidden flex justify-around">
        <div className={`w-[1px] h-full light-ray-vertical opacity-30 ${!isDark && "bg-zinc-300/30"}`} />
        <div className={`w-[1px] h-full light-ray-vertical opacity-20 hidden md:block ${!isDark && "bg-zinc-300/30"}`} />
        <div className={`w-[1px] h-full light-ray-vertical opacity-40 ${!isDark && "bg-zinc-300/30"}`} />
        <div className={`w-[1px] h-full light-ray-vertical opacity-25 hidden md:block ${!isDark && "bg-zinc-300/30"}`} />
        <div className={`w-[1px] h-full light-ray-vertical opacity-35 ${!isDark && "bg-zinc-300/30"}`} />
      </div>

      {/* 2. Gemini color blur glows background layer */}
      <div className="absolute top-[25%] left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none z-0 opacity-40">
        <div className={`absolute top-10 left-[15%] w-[350px] h-[350px] rounded-full filter blur-[120px] mix-blend-screen animate-pulse-slow ${
          isDark ? "bg-purple-900/15" : "bg-purple-300/10"
        }`} />
        <div className={`absolute bottom-20 right-[15%] w-[400px] h-[400px] rounded-full filter blur-[140px] mix-blend-screen animate-pulse-slow ${
          isDark ? "bg-blue-900/20" : "bg-blue-300/15"
        }`} style={{ animationDelay: "3s" }} />
      </div>

      {/* =======================================================
          HEADER & NAVIGATION BAR
         ======================================================= */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        theme={theme} 
        toggleTheme={toggleTheme} 
      />

      {/* =======================================================
          CORE SCROLLABLE CONTENT BODY
         ======================================================= */}
      <main className="relative z-10 flex-grow pt-28 pb-20 px-4 md:px-8 max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: LANDING PAGE HOME */}
          {activeTab === "home" && (
            <motion.div
              key="tab-home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="w-full"
            >
              <HomeHero theme={theme} setActiveTab={setActiveTab} />
            </motion.div>
          )}

          {/* TAB 2: PLAYFAIR MODULE */}
          {activeTab === "playfair" && (
            <motion.div
              key="tab-playfair"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="w-full flex flex-col gap-12"
            >
              <PlayfairSection theme={theme} />

              {/* Chatbox section for File Drag & Drop */}
              <div className="border-t border-zinc-200/10 pt-10 space-y-6">
                <div className="text-center max-w-md mx-auto">
                  <span className="text-[10px] font-mono tracking-wider bg-violet-500/10 text-violet-400 px-2 py-0.5 rounded-full uppercase font-bold">
                    Trò Chuyện Crypto AI &bull; Độc Quyền Gemini
                  </span>
                  <h4 className={`font-display font-semibold text-lg mt-2 ${isDark ? "text-zinc-200" : "text-zinc-900"}`}>
                    Hỗ Trợ Thám Mã &amp; Học Thuật AI
                  </h4>
                  <p className={`text-xs mt-0.5 leading-relaxed ${isDark ? "text-zinc-500" : "text-zinc-500"}`}>
                    Kéo thả tài liệu mật thư hoặc điền câu hỏi để đề xuất phân tích thông tin bảo mật tối ưu từ trợ lý trí tuệ nhân tạo.
                  </p>
                </div>

                <AICryptoChat theme={theme} />
              </div>
            </motion.div>
          )}

          {/* TAB 3: RSA MODULE */}
          {activeTab === "rsa" && (
            <motion.div
              key="tab-rsa"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="w-full flex flex-col gap-12"
            >
              <RSASection theme={theme} />

              {/* Chatbox section for File Drag & Drop */}
              <div className="border-t border-zinc-200/10 pt-10 space-y-6">
                <div className="text-center max-w-md mx-auto">
                  <span className="text-[10px] font-mono tracking-wider bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded-full uppercase font-bold">
                    Hội Thoại Thám Mã RSA &bull; Gemini AI
                  </span>
                  <h4 className={`font-display font-semibold text-lg mt-2 ${isDark ? "text-zinc-200" : "text-zinc-900"}`}>
                    Trợ Trình Thám Khảo Khóa RSA
                  </h4>
                  <p className={`text-xs mt-0.5 leading-relaxed ${isDark ? "text-zinc-500" : "text-zinc-500"}`}>
                    Hỏi đáp chuyên sâu về độ dài chuỗi khóa số PEM, phân tích nguyên tố, hoặc giải trình cơ sở toán học mật mã.
                  </p>
                </div>

                <AICryptoChat theme={theme} />
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* =======================================================
          FOOTER DETAIL COMPONENT
         ======================================================= */}
      <Footer />

    </div>
  );
}

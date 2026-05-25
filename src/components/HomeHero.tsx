import { ShieldAlert, Cpu, Lock, ArrowUpRight, HelpCircle } from "lucide-react";
import { AppTab } from "../types";
import { motion } from "motion/react";

interface HomeHeroProps {
  theme: "dark" | "light";
  setActiveTab: (tab: AppTab) => void;
}

export default function HomeHero({ theme, setActiveTab }: HomeHeroProps) {
  const isDark = theme === "dark";

  return (
    <div className="w-full flex flex-col gap-16 relative py-6">
      
      {/* 1. HERO HEADER SECTION */}
      <section className="relative text-center max-w-4xl mx-auto flex flex-col items-center gap-8 py-10">
        
        {/* Decorative Crypto Glass Pill */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] font-mono tracking-widest uppercase border border-blue-500/20 bg-blue-500/5 text-blue-400"
        >
          <ShieldAlert className="h-3 w-3 animate-pulse text-blue-400" />
          MÔ HÌNH MẬT MÃ BẤT ĐỐI XỨNG &bull; CRYPTO x AI
        </motion.div>

        {/* Hero Title */}
        <div className="space-y-4">
          <motion.h1 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className={`font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[1.1] ${
              isDark ? "samsung-neon-text select-none" : "text-zinc-950 font-extrabold"
            }`}
          >
            Khai Phóng Kỷ Nguyên <br />
            <span className={isDark ? "gemini-neon-text" : "text-blue-600 block sm:inline"}>
              Bảo Mật Bất Đối Xứng
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className={`max-w-2xl mx-auto text-xs sm:text-sm font-sans leading-relaxed ${
              isDark ? "text-zinc-400" : "text-zinc-650"
            }`}
          >
            Sự giao hòa tuyệt hảo giữa thuật giải đối xứng kinh điển của Huân tước Playfair và bộ ba Rivest-Shamir-Adleman (RSA) được thiết kế nguyên bản trên nền Glassmorphism tối giản và tăng lực tuyệt đối từ hệ thống AI thông minh bậc nhất.
          </motion.p>
        </div>

        {/* CTA Buttons */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center"
        >
          <button
            onClick={() => setActiveTab("playfair")}
            className="w-full sm:w-auto px-8 py-4 rounded-xl text-xs sm:text-sm font-semibold font-display text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30"
            id="cta-start-btn"
          >
            <Lock className="h-4 w-4" />
            Trải nghiệm Ma trận Mã hóa AI
          </button>
          
          <button
            onClick={() => {
              const el = document.getElementById("crypto-concepts-section");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            className={`w-full sm:w-auto px-8 py-4 rounded-xl text-xs sm:text-sm font-semibold font-display border flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isDark 
                ? "border-zinc-800 text-zinc-300 bg-zinc-950/20 hover:bg-zinc-900/40" 
                : "border-zinc-300 text-zinc-700 bg-white hover:bg-zinc-50"
            }`}
          >
            Tìm hiểu nguyên lý
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </motion.div>

        {/* Background Radial Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[500px] h-[300px] gemini-glow-bg opacity-45 pointer-events-none -z-10" />

      </section>

      {/* 2. CRYPTO CONCEPTS & EDUCATION SECTION */}
      <section id="crypto-concepts-section" className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch pt-8 border-t border-zinc-200/10">
        
        {/* Playfair Concept Card */}
        <motion.div 
          whileHover={{ y: -5 }}
          className={`p-8 rounded-2xl flex flex-col gap-6 relative overflow-hidden transition-all duration-300 ${
            isDark ? "glass-panel" : "bg-white/95 border border-zinc-200/80 shadow-md"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center font-bold font-mono">
              PL
            </div>
            <div>
              <h3 className={`font-display font-bold text-lg ${isDark ? "text-zinc-100" : "text-zinc-900"}`}>
                Mật Mã Playfair (1854)
              </h3>
              <p className="text-[10px] text-zinc-500 font-mono">Symmetric Cipher Matrix</p>
            </div>
          </div>

          <div className="text-xs space-y-3 font-sans leading-relaxed flex-grow">
            <p className={isDark ? "text-zinc-400" : "text-zinc-650"}>
              Được phát minh bởi Charles Wheatley nhưng đặt tên theo Nam tước Lyon Playfair. Đây là thuật toán mã hóa thay thế đa chữ cái đối xứng đầu tiên dựa trên ma trận khóa kích cỡ 5&times;5.
            </p>
            
            <div className={`p-4 rounded-xl space-y-2.5 font-mono text-[11px] ${
              isDark ? "bg-zinc-950/40 border border-zinc-900" : "bg-zinc-50 border border-zinc-200"
            }`}>
              <div className="font-bold text-blue-400">Quy tắc mã hóa mấu chốt:</div>
              <ul className="list-disc pl-4 space-y-1.5 text-zinc-400">
                <li className={isDark ? "text-zinc-400" : "text-zinc-600"}>Ghép ký tự bản rõ thành từng cặp (Digraphs), chèn chữ X nếu trùng lặp.</li>
                <li className={isDark ? "text-zinc-400" : "text-zinc-600"}>Nếu cặp chữ đồng hàng: Dịch chuyển vòng tròn một bước sang phải.</li>
                <li className={isDark ? "text-zinc-400" : "text-zinc-600"}>Nếu đồng cột: Dịch chuyển vòng tròn một bước đi xuống dưới.</li>
                <li className={isDark ? "text-zinc-400" : "text-zinc-600"}>Khác hàng khác cột: Hoán đổi góc chéo của đa diện chữ nhật.</li>
              </ul>
            </div>
          </div>

          <button 
            onClick={() => setActiveTab("playfair")}
            className="w-full py-3 px-4 rounded-xl font-display text-xs font-semibold text-center mt-2 cursor-pointer transition-colors text-blue-400 border border-blue-500/10 bg-blue-500/5 hover:bg-blue-500/10"
          >
            Chạy mẫu thử Playfair
          </button>
        </motion.div>

        {/* RSA Concept Card */}
        <motion.div 
          whileHover={{ y: -5 }}
          className={`p-8 rounded-2xl flex flex-col gap-6 relative overflow-hidden transition-all duration-300 ${
            isDark ? "glass-panel" : "bg-white/95 border border-zinc-200/80 shadow-md"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold font-mono">
              RS
            </div>
            <div>
              <h3 className={`font-display font-bold text-lg ${isDark ? "text-zinc-100" : "text-zinc-900"}`}>
                Mật Mã RSA (1977)
              </h3>
              <p className="text-[10px] text-zinc-500 font-mono">Asymmetric Mathematical Engine</p>
            </div>
          </div>

          <div className="text-xs space-y-3 font-sans leading-relaxed flex-grow">
            <p className={isDark ? "text-zinc-400" : "text-zinc-650"}>
              Do ba nhà toán học Rivest, Shamir và Adleman giới thiệu. Hoạt động trên tính chất một chiều của hàm số nguyên lớn: Việc nhân hai số nguyên tố rất đơn giản, nhưng việc phân tích tích số ngược lại là vô cùng phức tạp.
            </p>

            <div className={`p-4 rounded-xl space-y-2.5 font-mono text-[11px] ${
              isDark ? "bg-zinc-950/40 border border-zinc-900" : "bg-zinc-50 border border-zinc-200"
            }`}>
              <div className="font-bold text-purple-400">Các phương trình nền móng:</div>
              <ul className="list-disc pl-4 space-y-1.5 text-zinc-400">
                <li className={isDark ? "text-zinc-400" : "text-zinc-600"}>Mạch modulo: <code className="bg-zinc-800/20 px-1 rounded text-zinc-300">n = p &times; q</code> làm gốc Modulus.</li>
                <li className={isDark ? "text-zinc-400" : "text-zinc-600"}>Sơ đồ Euler: <code className="bg-zinc-800/20 px-1 rounded text-zinc-300">&phi; = (p-1)(q-1)</code>.</li>
                <li className={isDark ? "text-zinc-400" : "text-zinc-600"}>Mã hóa bản văn: <code className="bg-zinc-800/20 px-1 rounded text-zinc-300">C = M^e (mod n)</code>.</li>
                <li className={isDark ? "text-zinc-400" : "text-zinc-600"}>Giải mã bản mật: <code className="bg-zinc-800/20 px-1 rounded text-zinc-300">M = C^d (mod n)</code>.</li>
              </ul>
            </div>
          </div>

          <button 
            onClick={() => setActiveTab("rsa")}
            className="w-full py-3 px-4 rounded-xl font-display text-xs font-semibold text-center mt-2 cursor-pointer transition-colors text-purple-400 border border-purple-500/10 bg-purple-500/5 hover:bg-purple-500/10"
          >
            Chạy mẫu thử RSA
          </button>
        </motion.div>

      </section>

      {/* 3. SAFETY NOTIFICATION BAR */}
      <section className={`p-6 rounded-2xl flex flex-col sm:flex-row items-center gap-4 transition-all duration-300 ${
        isDark ? "bg-zinc-900/40 border border-zinc-800" : "bg-zinc-100 border border-zinc-200"
      }`}>
        <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 shrink-0">
          <HelpCircle className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <h4 className={`font-semibold text-xs ${isDark ? "text-zinc-200" : "text-zinc-800"}`}>
            Bảo mật tuyệt đối cấp độ Client-Side
          </h4>
          <p className={`text-[11px] leading-normal ${isDark ? "text-zinc-500" : "text-zinc-500"}`}>
            Nexus Cryptography hoạt động phi tập trung. Phép biến đổi ma thức Playfair và phép toán lũy thừa nguyên lớn RSA đều được thực thi cục bộ ngay tại trình duyệt của bạn nhằm loại trừ nguy cơ rò rỉ cơ sở dữ liệu.
          </p>
        </div>
      </section>

    </div>
  );
}

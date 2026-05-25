import { Terminal, Shield, Cpu, Lock } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-[#000000] border-t border-zinc-900 py-12 px-6 flex flex-col items-center">
      <div className="max-w-7xl w-full grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        
        {/* About column */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center">
              <Lock className="h-3 w-3 text-white" />
            </div>
            <span className="font-display font-semibold text-sm text-white tracking-widest uppercase">
              Playfair &amp; RSA Engine
            </span>
          </div>
          <p className="text-xs text-zinc-500 font-sans leading-relaxed">
            Hệ thống bảo mật tối tân kết hợp hai mô thức mã hóa kinh điển: mật mã đối xứng dòng Playfair và mật mã bất đối xứng RSA đột phá, hỗ trợ tối ưu bởi trí tuệ nhân tạo Gemini.
          </p>
        </div>

        {/* Cryptographic principles column */}
        <div className="flex flex-col gap-3">
          <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
            <Terminal className="h-4 w-4 text-purple-400" />
            QUY CHUẨN MẬT MÃ HỌC
          </span>
          <div className="text-xs font-mono text-zinc-500 space-y-2">
            <p className="flex items-start gap-1">
              <span className="text-purple-400 font-bold">&gt;</span> Playfair: Quy tắc thay thế cặp ký tự đồng dòng, cột hoặc chéo ma trận.
            </p>
            <p className="flex items-start gap-1">
              <span className="text-blue-400 font-bold">&gt;</span> RSA: Hàm một chiều sử dụng phép chia lấy dư lũy thừa số nguyên lớn gộp nhóm.
            </p>
          </div>
        </div>

        {/* Certifications and details column */}
        <div className="flex flex-col gap-3 items-start md:items-end md:text-right">
          <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest flex items-center md:flex-row-reverse gap-1.5">
            <Shield className="h-4 w-4 text-blue-400" />
            BẢO MẬT &amp; RIÊNG TƯ
          </span>
          <p className="text-xs text-zinc-500 font-sans leading-relaxed max-w-sm">
            Toàn bộ thuật giải chạy trực tiếp tại client bảo đảm bí mật tuyệt đối. Trí tuệ nhân tạọ Gemini chạy ở API phía máy chủ không lưu hồ sơ người dùng.
          </p>
        </div>
      </div>

      <div className="max-w-7xl w-full border-t border-zinc-900 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Left trademark */}
        <p className="text-xs text-zinc-600 font-mono">
          &copy; {currentYear} CRYPTO X AI. ALL RIGHTS RESERVED.
        </p>

        {/* Dynamic technology labels */}
        <div className="flex items-center gap-6 text-[10px] text-zinc-600 font-mono">
          <span className="flex items-center gap-1">
            <Shield className="h-3 w-3 text-blue-500" /> BẢO MẬT CLIENT-SIDE
          </span>
          <span>TRÍ TUỆ NHÂN TẠO AI</span>
          <span>HIỆU NĂNG TỐI ƯU</span>
        </div>
      </div>
    </footer>
  );
}

import { useState, useEffect, useRef, ChangeEvent } from "react";
import { 
  Key, 
  Upload, 
  Copy, 
  Check, 
  RefreshCw, 
  AlertCircle, 
  Database,
  Lock,
  Unlock,
  Sparkles,
  Info,
  Layers,
  Star,
  ShieldCheck,
  Grid3X3
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  generatePlayfairMatrix, 
  preparePlayfairText, 
  encryptPlayfair, 
  decryptPlayfair 
} from "../utils/crypto";
import { PasswordAnalysis } from "../types";

interface PlayfairSectionProps {
  theme: "dark" | "light";
}

export default function PlayfairSection({ theme }: PlayfairSectionProps) {
  const isDark = theme === "dark";
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Matrix Keyword State
  const [keyPlayfair, setKeyPlayfair] = useState("CRYPTOXAI");
  const [matrix, setMatrix] = useState<ReturnType<typeof generatePlayfairMatrix> | null>(null);

  // Data Processing States
  const [dataType, setDataType] = useState<"message" | "password">("message");
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [processingError, setProcessingError] = useState<string | null>(null);
  const [copiedOutput, setCopiedOutput] = useState(false);

  // AI Password Analysis States
  const [passAiLoading, setPassAiLoading] = useState(false);
  const [passAiAnalysis, setPassAiAnalysis] = useState<PasswordAnalysis | null>(null);
  const [passAiError, setPassAiError] = useState<string | null>(null);
  const [copiedPassSuggest, setCopiedPassSuggest] = useState<number | null>(null);

  // Re-generate matrix on keyword change
  useEffect(() => {
    try {
      const generated = generatePlayfairMatrix(keyPlayfair);
      setMatrix(generated);
    } catch (e) {
      // Ignore
    }
  }, [keyPlayfair]);

  // Randomize word keys helper
  const handleRandomizeKey = () => {
    const defaultKeys = [
      "CRYPTOXAI", "GEMINI AI", "DISRUPTIVE", "QUANTUM", 
      "SECURITY", "SECURITY AI", "NEXUS CRYPTO", "ALGORITHM",
      "KRAKEN", "CYBERNET", "SAMSUNGX", "METAVERSE", "VALKYRIE"
    ];
    const picked = defaultKeys[Math.floor(Math.random() * defaultKeys.length)];
    setKeyPlayfair(picked);
  };

  // File upload reader
  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const r = new FileReader();
    r.onload = (evt) => {
      const text = evt.target?.result;
      if (typeof text === "string") {
        setInputText(text);
      }
    };
    r.readAsText(file);
  };

  // Perform Playfair encryption
  const handleEncryptData = () => {
    setProcessingError(null);
    setPassAiAnalysis(null);
    setPassAiError(null);

    if (!inputText.trim()) {
      setProcessingError("Vui lòng điền nội dung cần mã hóa trước!");
      return;
    }

    try {
      const cipher = encryptPlayfair(inputText, keyPlayfair);
      if (!cipher) {
        setProcessingError("Bản rõ cần ít nhất 1 chữ cái để mã hóa Playfair.");
        return;
      }
      setOutputText(cipher);
    } catch (err: any) {
      setOutputText("");
      setProcessingError(err.message || "Mã hóa thất bại.");
    }
  };

  // Perform Playfair decryption
  const handleDecryptData = () => {
    setProcessingError(null);
    setPassAiAnalysis(null);
    setPassAiError(null);

    if (!inputText.trim()) {
      setProcessingError("Vui lòng điền bản mã cần giải mã trước!");
      return;
    }

    try {
      const plain = decryptPlayfair(inputText, keyPlayfair);
      setOutputText(plain);
    } catch (err: any) {
      setOutputText("");
      setProcessingError(err.message || "Giải mã thất bại. Vui lòng kiểm tra xem độ dài bản mã có chẵn hay không!");
    }
  };

  // Run AI analysis
  const handleAnalyzePasswordWithAI = async () => {
    if (!inputText.trim()) return;
    setPassAiLoading(true);
    setPassAiError(null);
    setPassAiAnalysis(null);

    try {
      const response = await fetch("/api/gemini/analyze-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: inputText }),
      });

      if (!response.ok) {
        throw new Error("Không thể liên hệ với Gemini AI.");
      }

      const data = await response.json();
      setPassAiAnalysis(data);
    } catch (err: any) {
      setPassAiError(err.message || "Lỗi giao tiếp máy chủ.");
    } finally {
      setPassAiLoading(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col gap-8 pb-12">
      
      {/* Header section */}
      <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
        <span className="p-1 px-3 self-center rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-mono tracking-widest uppercase">
          Mật Mã Đơn Hợp Hoán Đổi Cổ Điển
        </span>
        <h2 className={`font-display font-medium text-3xl tracking-tight ${
          isDark ? "text-white samsung-neon-text-glow" : "text-zinc-900 font-extrabold"
        }`}>
          Mã Hóa Đối Xứng Playfair
        </h2>
        <p className={`text-xs ${isDark ? "text-zinc-400" : "text-zinc-650"}`}>
          Kỹ thuật mã hóa theo từng cặp ký tự hoán vị song hành thông qua ma trận ô vuông 5&times;5 linh động và giải pháp thám mật mã bằng AI.
        </p>
      </div>

      {/* Main interface grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Playfair Parameter Controller (5 columns) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className={`p-6 rounded-2xl flex flex-col gap-5 border relative overflow-hidden ${
            isDark ? "glass-panel" : "bg-white border-zinc-200 shadow-md"
          }`}>
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full filter blur-[40px] opacity-10 bg-indigo-500 pointer-events-none" />
            
            <div className="flex items-center justify-between border-b border-zinc-500/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                  <Grid3X3 className="h-4.5 w-4.5" />
                </span>
                <span className={`text-xs font-mono uppercase tracking-widest ${isDark ? "text-zinc-300" : "text-zinc-850 font-bold"}`}>
                  Cấu Hình Ma Trận
                </span>
              </div>

              <button
                type="button"
                onClick={handleRandomizeKey}
                className={`p-1 rounded border text-zinc-400 transition-colors cursor-pointer ${
                  isDark ? "border-zinc-800 hover:bg-zinc-805" : "border-zinc-200 hover:bg-zinc-50"
                }`}
                title="Ngẫu nhiên từ khóa"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Keyword Input field */}
            <div className="space-y-2">
              <label className="block text-[10px] text-zinc-400 font-mono uppercase">Từ Khóa Ma Trận</label>
              <input
                type="text"
                value={keyPlayfair}
                onChange={(e) => setKeyPlayfair(e.target.value)}
                placeholder="Ví dụ: CRYPTOXAI"
                className={`w-full px-4 py-3 rounded-xl text-xs font-semibold tracking-wider glass-input ${
                  !isDark && "bg-zinc-50 border-zinc-300 text-zinc-900 focus:bg-white"
                }`}
              />
              <p className="text-[9px] text-zinc-500 leading-normal font-mono">
                * Ký tự không thuộc A-Z và dấu tiếng Việt sẽ tự động loại bỏ. Ký tự &quot;J&quot; gộp thành &quot;I&quot;.
              </p>
            </div>

            {/* 5x5 Grid Presentation */}
            {matrix && (
              <div className="space-y-3 pt-2">
                <span className="block text-[10px] text-center text-zinc-500 font-mono uppercase tracking-wider">
                  Bản Nhận Diện Ma Trận Ô Số 5&times;5
                </span>
                <div className="grid grid-cols-5 gap-1.5 max-w-[200px] mx-auto bg-zinc-950/20 p-2.5 rounded-xl border border-zinc-850">
                  {matrix.grid.map((row, rIdx) =>
                    row.map((char, cIdx) => (
                      <div
                        key={`${rIdx}-${cIdx}`}
                        className={`aspect-square flex items-center justify-center font-mono font-black text-xs rounded-lg border transition-all duration-300 ${
                          isDark
                            ? "bg-zinc-900/60 border-zinc-800 text-zinc-300"
                            : "bg-white border-zinc-200 text-zinc-850 shadow-sm"
                        }`}
                      >
                        {char}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Data processing & output layout (7 columns) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className={`p-6 rounded-2xl flex flex-col gap-4 border relative overflow-hidden ${
            isDark ? "glass-panel" : "bg-white border-zinc-200 shadow-md"
          }`}>
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full filter blur-[50px] opacity-10 bg-indigo-500 pointer-events-none" />

            {/* Title & switch */}
            <div className="flex justify-between items-center border-b border-zinc-500/10 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                  <Database className="h-4.5 w-4.5" />
                </span>
                <span className={`text-xs font-mono uppercase tracking-widest ${isDark ? "text-zinc-300" : "text-zinc-850 font-bold"}`}>
                  Thao Tác Dữ Liệu
                </span>
              </div>
              
              {/* Target Toggle */}
              <div className={`p-0.5 rounded-lg flex border transition-all ${
                isDark ? "bg-zinc-950/40 border-zinc-850" : "bg-zinc-100 border-zinc-200"
              }`}>
                <button
                  onClick={() => setDataType("message")}
                  className={`px-3 py-1 rounded text-[10px] font-bold cursor-pointer transition-all ${
                    dataType === "message"
                      ? isDark ? "bg-zinc-805 text-white shadow-sm" : "bg-white text-indigo-600 shadow-sm border border-zinc-200"
                      : "text-zinc-500 hover:text-zinc-400"
                  }`}
                >
                  Thông điệp
                </button>
                <button
                  onClick={() => setDataType("password")}
                  className={`px-3 py-1 rounded text-[10px] font-bold cursor-pointer transition-all ${
                    dataType === "password"
                      ? isDark ? "bg-zinc-805 text-white shadow-sm" : "bg-white text-indigo-600 shadow-sm border border-zinc-200"
                      : "text-zinc-500 hover:text-zinc-400"
                  }`}
                >
                  Mật khẩu
                </button>
              </div>
            </div>

            {/* Input Label and file loading */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase text-zinc-500">
                {dataType === "message" ? "Văn Bản Cần Mã Hóa / Giải Mã" : "Mật Khẩu Cần Thao Tác Bảo Mật"}
              </span>

              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".txt,.json,.xml"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all duration-200 cursor-pointer flex items-center gap-1 hover:scale-105 active:scale-95 ${
                    isDark 
                      ? "bg-zinc-900 border-zinc-800 text-blue-400 hover:text-white" 
                      : "bg-zinc-50 border-zinc-200 text-blue-600 hover:bg-zinc-100"
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Đọc Tệp</span>
                </button>
              </div>
            </div>

            {/* Main textual textarea */}
            <textarea
              rows={4}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={dataType === "message" ? "Nhập thông điệp chữ cần làm việc tại đây..." : "Nhập mật khẩu..."}
              className={`w-full p-4 rounded-xl text-xs font-semibold glass-input leading-relaxed ${
                !isDark && "bg-zinc-50 border-zinc-300 text-zinc-900 focus:bg-white"
              }`}
            />

            {/* Twin execute buttons */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleEncryptData}
                className="w-full py-3 px-4 rounded-xl font-display font-semibold text-xs text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-blue-500/10"
              >
                <Lock className="h-4 w-4 text-blue-250" />
                Mã hóa Playfair
              </button>

              <button
                type="button"
                onClick={handleDecryptData}
                className="w-full py-3 px-4 rounded-xl font-display font-semibold text-xs text-white bg-gradient-to-r from-pink-600 to-rose-600 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-pink-500/10"
              >
                <Unlock className="h-4 w-4 text-pink-250" />
                Giải mã Playfair
              </button>
            </div>

            {processingError && (
              <div className="p-3 bg-red-950/20 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-start gap-2 mt-1">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{processingError}</span>
              </div>
            )}

            {/* Output Segment */}
            <AnimatePresence mode="wait">
              {outputText && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={`p-5 rounded-2xl border flex flex-col gap-3 relative mt-1 ${
                    isDark ? "bg-zinc-950/50 border-emerald-500/10" : "bg-zinc-50 border-zinc-350 text-zinc-800"
                  }`}
                >
                  <div className="flex justify-between items-center border-b border-zinc-500/10 pb-2">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">KẾT QUẢ ĐẦU RA PLAYFAIR</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(outputText);
                        setCopiedOutput(true);
                        setTimeout(() => setCopiedOutput(false), 2000);
                      }}
                      className={`text-[9px] font-mono px-2 py-0.5 rounded border flex items-center gap-1 cursor-pointer transition-all ${
                        isDark 
                          ? "bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white" 
                          : "bg-white border-zinc-250 text-zinc-700 hover:bg-zinc-100"
                      }`}
                    >
                      {copiedOutput ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedOutput ? "Đã chép" : "Sao chép"}</span>
                    </button>
                  </div>

                  <div className={`p-4 rounded-xl font-mono text-xs break-all leading-normal select-all ${
                    isDark ? "bg-zinc-950 text-emerald-400 border border-zinc-900" : "bg-white text-emerald-700 border border-zinc-200"
                  }`}>
                    {outputText}
                  </div>

                  {dataType === "password" && (
                    <div className="pt-2 border-t border-zinc-850 flex flex-col gap-3">
                      <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                        <Info className="h-3.5 w-3.5" />
                        <span>Mật khẩu của bạn đã được mã hóa Playfair thành công. Hãy bấm nút thám định độ an toàn bằng AI.</span>
                      </div>

                      <button
                        type="button"
                        onClick={handleAnalyzePasswordWithAI}
                        disabled={passAiLoading}
                        className="w-max py-2 px-4 self-start rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {passAiLoading ? (
                          <>
                            <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Đang hỏi Gemini AI...
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-4 w-4 text-cyan-200 animate-pulse" />
                            Kiểm chứng độ an mật khẩu với AI
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* RENDERING PASSWORD ANALYSIS IF TRIGGERED */}
            {passAiError && (
              <div className="p-3 bg-red-950/20 border border-red-500/20 text-red-500 text-xs rounded-xl flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{passAiError}</span>
              </div>
            )}

            <AnimatePresence mode="wait">
              {passAiAnalysis && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`p-5 rounded-2xl border flex flex-col gap-4 ${
                    isDark ? "bg-zinc-950/50 border-blue-500/15" : "bg-white border-zinc-250 shadow-sm"
                  }`}
                >
                  <div className="flex justify-between items-center border-b border-zinc-805 pb-3 flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <div className="h-8.5 w-8.5 rounded-lg bg-gradient-to-tr from-emerald-500 to-blue-500 flex items-center justify-center">
                        <ShieldCheck className="h-4.5 w-4.5 text-white" />
                      </div>
                      <div>
                        <h4 className={`font-semibold text-xs ${isDark ? "text-zinc-100" : "text-zinc-900"}`}>Nhận định An ninh AI</h4>
                        <p className="text-[9px] text-zinc-500 font-mono">POWERED BY GEMINI 3.5 FLASH</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-zinc-950/20 px-2 rounded-lg py-1 border border-zinc-800">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= passAiAnalysis.rating
                              ? "text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]"
                              : "text-zinc-750"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-[9px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Cấu trúc &amp; Đánh giá mật khẩu</span>
                    <p className={`text-xs leading-relaxed ${isDark ? "text-zinc-300" : "text-zinc-750"}`}>
                      {passAiAnalysis.feedback}
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-zinc-850 pt-2">
                    <span className="block text-[9px] font-mono uppercase tracking-wider text-zinc-500">Mật khẩu khuyên dùng (Click để copy)</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {passAiAnalysis.suggestions.map((sug, i) => (
                        <div
                          key={i}
                          onClick={() => {
                            navigator.clipboard.writeText(sug);
                            setCopiedPassSuggest(i);
                            setTimeout(() => setCopiedPassSuggest(null), 2000);
                          }}
                          className={`p-2 px-3 rounded-lg border text-xs font-mono flex items-center justify-between cursor-pointer transition-all duration-200 ${
                            isDark 
                              ? "bg-zinc-900/40 border-zinc-850 hover:border-blue-500/40 hover:bg-zinc-900/80" 
                              : "bg-zinc-50 border-zinc-200 hover:border-blue-300 hover:bg-zinc-100/50"
                          }`}
                        >
                          <span className="text-blue-400 truncate max-w-[85%]">{sug}</span>
                          {copiedPassSuggest === i ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-zinc-500" />}
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>

      </div>

    </div>
  );
}

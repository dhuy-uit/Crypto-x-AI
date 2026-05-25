import { useState, useEffect, useRef, ChangeEvent } from "react";
import { 
  Key, 
  Shield, 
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
  Cpu
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  isPrimeBigInt, 
  getSamplePrimes, 
  generateRSAKeys, 
  encryptRSA, 
  decryptRSA,
  generatePublicKeyPEM,
  generatePrivateKeyPEM,
  parsePEMToRSA,
  parsePrivatePEMToRSA
} from "../utils/cryptoUtils";
import { PasswordAnalysis } from "../types";

interface RSASectionProps {
  theme: "dark" | "light";
}

export default function RSASection({ theme }: RSASectionProps) {
  const isDark = theme === "dark";
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Core Key States
  const [keyMode, setKeyMode] = useState<"generate" | "manual">("generate");
  const [pVal, setPVal] = useState("1009");
  const [qVal, setQVal] = useState("1223");
  const [generatedKeys, setGeneratedKeys] = useState<{ n: string; e: string; d: string } | null>(null);
  const [genError, setGenError] = useState<string | null>(null);

  // Generated PEMs
  const [publicPEM, setPublicPEM] = useState("");
  const [privatePEM, setPrivatePEM] = useState("");
  const [copiedKeyType, setCopiedKeyType] = useState<"n" | "e" | "d" | "pubPEM" | "privPEM" | null>(null);

  // Manual PEM Input States
  const [manualPEM, setManualPEM] = useState("");
  const [parsedManualKey, setParsedManualKey] = useState<{
    type: "public" | "private";
    n: string;
    e?: string;
    d?: string;
    bits: number;
  } | null>(null);
  const [manualError, setManualError] = useState<string | null>(null);

  // AI Security Analysis of Key
  const [keyAiLoading, setKeyAiLoading] = useState(false);
  const [keyAiAnalysis, setKeyAiAnalysis] = useState<string | null>(null);
  const [keyAiError, setKeyAiError] = useState<string | null>(null);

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

  const samplePrimes = getSamplePrimes();

  // 1. Tự động sinh khóa khi P, Q thay đổi
  useEffect(() => {
    if (keyMode === "generate") {
      try {
        setGenError(null);
        const keys = generateRSAKeys(pVal, qVal);
        setGeneratedKeys(keys);

        // Sinh PEM
        const pub = generatePublicKeyPEM(keys.n, keys.e);
        const priv = generatePrivateKeyPEM(keys.n, keys.e, keys.d, pVal, qVal);
        setPublicPEM(pub);
        setPrivatePEM(priv);
      } catch (err: any) {
        setGeneratedKeys(null);
        setPublicPEM("");
        setPrivatePEM("");
        setGenError(err.message || "Không thể khởi tạp cặp khóa RSA với P và Q này.");
      }
    }
  }, [pVal, qVal, keyMode]);

  // 2. Tự xử lý khi người dùng nhập PEM thủ công
  const handleManualPemChange = (val: string) => {
    setManualPEM(val);
    if (!val.trim()) {
      setParsedManualKey(null);
      setManualError(null);
      setKeyAiAnalysis(null);
      return;
    }

    try {
      setManualError(null);
      const isPrivate = val.includes("PRIVATE");
      
      let parsed;
      if (isPrivate) {
        parsed = parsePrivatePEMToRSA(val);
        // Ước tính số bit của Modulus
        const modulusBig = BigInt(parsed.n);
        const bits = modulusBig.toString(2).length;
        setParsedManualKey({
          type: "private",
          n: parsed.n,
          d: parsed.d,
          bits
        });
      } else {
        parsed = parsePEMToRSA(val);
        const modulusBig = BigInt(parsed.n);
        const bits = modulusBig.toString(2).length;
        setParsedManualKey({
          type: "public",
          n: parsed.n,
          e: parsed.e,
          bits
        });
      }
      setKeyAiAnalysis(null); // Reset AI analysis
    } catch (err: any) {
      setParsedManualKey(null);
      setManualError(err.message || "Khóa PEM không đúng chuẩn PKCS#1 hoặc X.509 RSA.");
    }
  };

  // 3. Đánh giá Khóa bằng Gemini AI
  const handleAnalyzeKeyWithAI = async () => {
    if (!parsedManualKey) return;
    setKeyAiLoading(true);
    setKeyAiError(null);
    setKeyAiAnalysis(null);

    const keyPEMToSend = manualPEM;

    try {
      const resp = await fetch("/api/gemini/analyze-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicKey: keyPEMToSend,
          bitLength: parsedManualKey.bits,
          exponent: parsedManualKey.type === "public" ? parsedManualKey.e : "Khóa cá nhân"
        })
      });

      if (!resp.ok) {
        throw new Error("Lỗi kết nối máy chủ Gemini AI.");
      }

      const data = await resp.json();
      setKeyAiAnalysis(data.analysis);
    } catch (e: any) {
      setKeyAiError(e.message || "Không thể thực hiện đánh giá khóa.");
    } finally {
      setKeyAiLoading(false);
    }
  };

  // Pick random primes helper
  const handleRandomizePrimes = () => {
    const pIdx = Math.floor(Math.random() * samplePrimes.length);
    let qIdx = Math.floor(Math.random() * samplePrimes.length);
    while (qIdx === pIdx) {
      qIdx = Math.floor(Math.random() * samplePrimes.length);
    }
    setPVal(samplePrimes[pIdx].toString());
    setQVal(samplePrimes[qIdx].toString());
  };

  // File uploader handler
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

  // 4. Thực thi Mã hóa với khóa công khai
  const handleEncryptData = () => {
    setProcessingError(null);
    setPassAiAnalysis(null);
    setPassAiError(null);

    if (!inputText.trim()) {
      setProcessingError("Vui lòng điền nội dung cần mã hóa trước!");
      return;
    }

    let nVal = "";
    let eVal = "";

    if (keyMode === "generate") {
      if (!generatedKeys) {
        setProcessingError("Không có khóa hợp lệ tự sinh.");
        return;
      }
      nVal = generatedKeys.n;
      eVal = generatedKeys.e;
    } else {
      if (!parsedManualKey) {
        setProcessingError("Chưa dán hoặc khóa tự dán bị lỗi, không lấy được Modulus!");
        return;
      }
      nVal = parsedManualKey.n;
      if (parsedManualKey.type !== "public") {
        setProcessingError("Vui lòng sử dụng khóa Công khai (Public Key) để mã hóa!");
        return;
      }
      eVal = parsedManualKey.e || "65537";
    }

    try {
      const hex = encryptRSA(inputText, eVal, nVal);
      setOutputText(hex);
    } catch (err: any) {
      setOutputText("");
      setProcessingError(err.message || "Quá trình mã hóa thất bại. Mã ký tự vượt quá phạm vi Modulus.");
    }
  };

  // 5. Thực thi Giải mã với Khóa cá nhân
  const handleDecryptData = () => {
    setProcessingError(null);
    setPassAiAnalysis(null);
    setPassAiError(null);

    if (!inputText.trim()) {
      setProcessingError("Vui lòng điền nội dung hex cần giải mã trước!");
      return;
    }

    let nVal = "";
    let dVal = "";

    if (keyMode === "generate") {
      if (!generatedKeys) {
        setProcessingError("Không có khóa hợp lệ tự sinh.");
        return;
      }
      nVal = generatedKeys.n;
      dVal = generatedKeys.d;
    } else {
      if (!parsedManualKey) {
        setProcessingError("Khóa thủ công chưa được nạp hoặc cấu trúc sai!");
        return;
      }
      if (parsedManualKey.type !== "private") {
        setProcessingError("Vui lòng nhập khóa Cá nhân (Private Key) để thực hiện giải mã!");
        return;
      }
      nVal = parsedManualKey.n;
      dVal = parsedManualKey.d || "";
    }

    try {
      const plain = decryptRSA(inputText, dVal, nVal);
      setOutputText(plain);
    } catch (err: any) {
      setOutputText("");
      setProcessingError("Lỗi giải mã: Khóa sai hoặc token hex không hợp chuẩn!");
    }
  };

  // 6. Đánh giá độ mạnh mật khẩu nguyên bản bằng Gemini AI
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
        throw new Error("Không thể nhận phân tích từ Gemini AI.");
      }

      const data = await response.json();
      setPassAiAnalysis(data);
    } catch (err: any) {
      setPassAiError(err.message || "Lỗi thám sát bảo mật.");
    } finally {
      setPassAiLoading(false);
    }
  };

  const copyKeyText = (text: string, type: "n" | "e" | "d" | "pubPEM" | "privPEM") => {
    navigator.clipboard.writeText(text);
    setCopiedKeyType(type);
    setTimeout(() => setCopiedKeyType(null), 2000);
  };

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col gap-8 pb-12">
      
      {/* Dynamic Header */}
      <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
        <span className="p-1 px-3 self-center rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-mono tracking-widest uppercase">
          Khóa Bất Đối Xứng RSA Ngoại Hạng
        </span>
        <h2 className={`font-display font-medium text-3xl tracking-tight ${
          isDark ? "text-white samsung-neon-text-glow" : "text-zinc-900 font-extrabold"
        }`}>
          Mật Mã Hóa Chuyên Sâu RSA
        </h2>
        <p className={`text-xs ${isDark ? "text-zinc-400" : "text-zinc-650"}`}>
          Hỗ trợ sinh mã PEM chuẩn PKCS#1 tối tân kết hợp đánh giá kiểm thử chất lượng khóa/mật mã thực tế bằng Trí Tuệ Nhân Tạo.
        </p>
      </div>

      {/* Main Container Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COMPONENT COLUMN: KEY MANAGEMENT (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className={`p-6 rounded-2xl flex flex-col gap-4 border relative overflow-hidden ${
            isDark ? "glass-panel" : "bg-white border-zinc-200 shadow-md"
          }`}>
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full filter blur-[40px] opacity-10 bg-blue-500 pointer-events-none" />
            
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
                <Key className="h-4.5 w-4.5" />
              </span>
              <span className={`text-xs font-mono uppercase tracking-widest ${isDark ? "text-zinc-300" : "text-zinc-800 font-bold"}`}>
                Quản lý Khóa (RSA Keys)
              </span>
            </div>

            {/* Sub Tabs: Tự sinh vs Nhập thủ công */}
            <div className={`p-1 rounded-xl flex border transition-all ${
              isDark ? "bg-zinc-950/80 border-zinc-850" : "bg-zinc-100 border-zinc-200"
            }`}>
              <button
                type="button"
                onClick={() => setKeyMode("generate")}
                className={`flex-grow py-2 text-xs font-semibold rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
                  keyMode === "generate"
                    ? isDark 
                      ? "bg-zinc-800 text-blue-400 shadow-sm"
                      : "bg-white text-blue-600 shadow-md border border-zinc-200"
                    : "text-zinc-400 hover:text-zinc-300"
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                <span>Tự sinh khóa</span>
              </button>
              <button
                type="button"
                onClick={() => setKeyMode("manual")}
                className={`flex-grow py-2 text-xs font-semibold rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
                  keyMode === "manual"
                    ? isDark 
                      ? "bg-zinc-800 text-blue-400 shadow-sm"
                      : "bg-white text-blue-600 shadow-md border border-zinc-200"
                    : "text-zinc-400 hover:text-zinc-300"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Nhập thủ công PKCS</span>
              </button>
            </div>

            {/* TAB CONTENT: GENERATE KEY (P, Q inputs) */}
            <AnimatePresence mode="wait">
              {keyMode === "generate" ? (
                <motion.div
                  key="generate-p-q"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="space-y-4"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono uppercase text-zinc-400">Thông số số nguyên tố</span>
                    <button
                      type="button"
                      onClick={handleRandomizePrimes}
                      className={`text-[10px] cursor-pointer font-bold px-2 py-1 rounded border flex items-center gap-1 transition-all ${
                        isDark 
                          ? "border-zinc-800 text-zinc-3 w-max bg-zinc-950/40 hover:bg-zinc-900" 
                          : "border-zinc-200 text-zinc-700 bg-zinc-50 hover:bg-zinc-100"
                      }`}
                    >
                      <RefreshCw className="h-3 w-3" />
                      Ngẫu nhiên P &amp; Q
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="block text-[10px] text-zinc-500 mb-1 font-mono">Nguyên tố P</span>
                      <div className="relative">
                        <input
                          type="number"
                          value={pVal}
                          onChange={(e) => setPVal(e.target.value)}
                          className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold glass-input pr-7 ${
                            !isDark && "bg-zinc-50 border-zinc-300 text-zinc-950 focus:bg-white"
                          }`}
                        />
                        <span className={`absolute right-2 top-3 block h-2 w-2 rounded-full ${
                          isPrimeBigInt(pVal ? BigInt(pVal) : 0n) ? "bg-emerald-500" : "bg-rose-500"
                        }`} />
                      </div>
                    </div>
                    <div>
                      <span className="block text-[10px] text-zinc-500 mb-1 font-mono">Nguyên tố Q</span>
                      <div className="relative">
                        <input
                          type="number"
                          value={qVal}
                          onChange={(e) => setQVal(e.target.value)}
                          className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold glass-input pr-7 ${
                            !isDark && "bg-zinc-50 border-zinc-300 text-zinc-950 focus:bg-white"
                          }`}
                        />
                        <span className={`absolute right-2 top-3 block h-2 w-2 rounded-full ${
                          isPrimeBigInt(qVal ? BigInt(qVal) : 0n) ? "bg-emerald-500" : "bg-rose-500"
                        }`} />
                      </div>
                    </div>
                  </div>

                  {genError && (
                    <div className="p-3 bg-red-950/25 border border-red-500/20 text-red-400 text-[11px] rounded-xl flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{genError}</span>
                    </div>
                  )}

                  {/* Generated Modulus Details */}
                  {generatedKeys && (
                    <div className={`p-4 rounded-xl space-y-2 border text-[11px] font-mono ${
                      isDark ? "bg-zinc-950/50 border-zinc-850 text-zinc-400" : "bg-zinc-50 border-zinc-200 text-zinc-700"
                    }`}>
                      <div className="flex justify-between items-center">
                        <span>Modulus (n): <strong className="text-zinc-200">{generatedKeys.n}</strong></span>
                        <button onClick={() => copyKeyText(generatedKeys.n, "n")}><Copy className="h-3 w-3 hover:text-white" /></button>
                      </div>
                      <div className="flex justify-between items-center border-t border-zinc-800/40 pt-1.5">
                        <span>Lũy thừa Công khai (e): <strong className="text-blue-400">{generatedKeys.e}</strong></span>
                        <button onClick={() => copyKeyText(generatedKeys.e, "e")}><Copy className="h-3 w-3 hover:text-white" /></button>
                      </div>
                      <div className="flex justify-between items-center border-t border-zinc-800/40 pt-1.5">
                        <span>Lũy thừa Bí mật (d): <strong className="text-pink-400">{generatedKeys.d}</strong></span>
                        <button onClick={() => copyKeyText(generatedKeys.d, "d")}><Copy className="h-3 w-3 hover:text-white" /></button>
                      </div>
                    </div>
                  )}

                  {/* PEM rendering widgets */}
                  {publicPEM && privatePEM && (
                    <div className="space-y-3 pt-2">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] text-zinc-500 font-mono">Bản PEM Khóa Công Khai (Public Key PEM)</span>
                          <button
                            onClick={() => copyKeyText(publicPEM, "pubPEM")}
                            className="text-[10px] text-blue-400 font-mono flex items-center gap-1 hover:text-white cursor-pointer"
                          >
                            {copiedKeyType === "pubPEM" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                            <span>Sao chép</span>
                          </button>
                        </div>
                        <pre className={`p-3 rounded-lg text-[9px] font-mono max-h-[110px] overflow-y-auto block whitespace-pre leading-normal ${
                          isDark ? "bg-zinc-950 text-zinc-400 border border-zinc-900" : "bg-zinc-100 text-zinc-600 border border-zinc-200"
                        }`}>
                          {publicPEM}
                        </pre>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] text-zinc-500 font-mono">Bản PEM Khóa Cá Nhân (Private Key PEM)</span>
                          <button
                            onClick={() => copyKeyText(privatePEM, "privPEM")}
                            className="text-[10px] text-pink-400 font-mono flex items-center gap-1 hover:text-white cursor-pointer"
                          >
                            {copiedKeyType === "privPEM" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                            <span>Sao chép</span>
                          </button>
                        </div>
                        <pre className={`p-3 rounded-lg text-[9px] font-mono max-h-[110px] overflow-y-auto block whitespace-pre leading-normal ${
                          isDark ? "bg-zinc-950 text-zinc-400 border border-zinc-900" : "bg-zinc-100 text-zinc-600 border border-zinc-200"
                        }`}>
                          {privatePEM}
                        </pre>
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : (
                /* TAB CONTENT: MANUAL PEM PASTING */
                <motion.div
                  key="manual-pasting"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-[10px] text-zinc-500 font-mono mb-1.5">Dán văn bản Khóa PEM (X.509 / PKCS#1)</label>
                    <textarea
                      rows={8}
                      value={manualPEM}
                      onChange={(e) => handleManualPemChange(e.target.value)}
                      placeholder="Dán mã khóa có chứa dòng -----BEGIN RSA PUBLIC KEY-----..."
                      className={`w-full p-3 rounded-xl text-[10px] font-mono leading-normal glass-input ${
                        manualError ? "border-rose-500/50 focus:border-rose-500" : ""
                      } ${!isDark && "bg-zinc-50 border-zinc-300 text-zinc-900 focus:bg-white"}`}
                    />
                  </div>

                  {manualError && (
                    <div className="p-3 bg-red-950/25 border border-red-500/20 text-red-400 text-[11px] rounded-xl flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{manualError}</span>
                    </div>
                  )}

                  {parsedManualKey && (
                    <div className={`p-4 rounded-xl space-y-2 border text-[11px] font-mono leading-relaxed ${
                      isDark ? "bg-zinc-950/60 border-zinc-850 text-emerald-400" : "bg-emerald-50/60 border-emerald-200 text-emerald-800"
                    }`}>
                      <div className="font-bold border-b border-zinc-800 pb-1 flex items-center justify-between">
                        <span className="uppercase flex items-center gap-1">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Pháp định khóa thành công!
                        </span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full ${
                          parsedManualKey.type === "public" ? "bg-blue-500/20 text-blue-400" : "bg-pink-500/20 text-pink-400"
                        }`}>
                          {parsedManualKey.type === "public" ? "Khóa Công Khai" : "Khóa Cá Nhân"}
                        </span>
                      </div>
                      <div>Độ dài ước lượng: <strong className="font-black text-white">{parsedManualKey.bits} bit</strong></div>
                      <div className="truncate">Modulus (n): {parsedManualKey.n}</div>
                      {parsedManualKey.type === "public" ? (
                        <div>Exponent (e): {parsedManualKey.e}</div>
                      ) : (
                        <div className="truncate">Exponent (d): {parsedManualKey.d}</div>
                      )}
                    </div>
                  )}

                  {/* AI Evaluation trigger for Public Key */}
                  {parsedManualKey && parsedManualKey.type === "public" && (
                    <button
                      type="button"
                      onClick={handleAnalyzeKeyWithAI}
                      disabled={keyAiLoading}
                      className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {keyAiLoading ? (
                        <>
                          <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Đang hỏi Trợ lý Gemini...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
                          Nhận xét độc bảo mật khóa AI
                        </>
                      )}
                    </button>
                  )}

                  {keyAiError && (
                    <div className="p-3 bg-amber-950/20 border border-amber-500/20 text-amber-400 text-[11px] rounded-xl flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{keyAiError}</span>
                    </div>
                  )}

                  {/* Rendering Key Analysis Results */}
                  {keyAiAnalysis && (
                    <div className={`p-4 rounded-xl space-y-2 border text-xs leading-relaxed ${
                      isDark ? "bg-zinc-950/40 border-zinc-800 text-zinc-300" : "bg-zinc-50 border-zinc-250 text-zinc-850 shadow-sm"
                    }`}>
                      <div className="flex items-center gap-1 border-b border-zinc-800 pb-1.5 font-bold font-mono text-[10px] text-blue-400 tracking-wider">
                        <Cpu className="h-3.5 w-3.5 text-blue-400" />
                        ĐÁNH GIÁ CỦA CHUYÊN GIA GEMINI AI:
                      </div>
                      <div className="whitespace-pre-line text-[11px]">
                        {keyAiAnalysis}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>

        {/* RIGHT COLUMN: DATA PROCESSING & AI RESULT (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className={`p-6 rounded-2xl flex flex-col gap-4 border relative overflow-hidden ${
            isDark ? "glass-panel" : "bg-white border-zinc-200 shadow-md"
          }`}>
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full filter blur-[50px] opacity-10 bg-indigo-500 pointer-events-none" />

            {/* Title section of data processor */}
            <div className="flex justify-between items-center border-b border-zinc-500/10 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                  <Database className="h-4.5 w-4.5" />
                </span>
                <span className={`text-xs font-mono uppercase tracking-widest ${isDark ? "text-zinc-300" : "text-zinc-850 font-bold"}`}>
                  Xử lý dữ liệu
                </span>
              </div>
              
              {/* Target Data style toggle (Message or Password) */}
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

            {/* Input label and file upload option */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase text-zinc-500">
                {dataType === "message" ? "Nhập thông điệp (Bản rõ / Bản mã hex)" : "Nhập mật khẩu cần kiểm tra an ninh"}
              </span>

              {/* Upload file support */}
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".txt,.json,.xml,.csv,.pem"
                  className="hidden"
                  id="rsa-file-uploader"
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

            {/* Main input textbox */}
            <textarea
              rows={4}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={dataType === "message" ? "Nhập thông điệp Plaintext hoặc dòng hex phân tách bằng dấu gạch ngang (-) để giải mã..." : "Nhập mật khẩu của bạn..."}
              className={`w-full p-4 rounded-xl text-xs font-semibold glass-input leading-relaxed ${
                !isDark && "bg-zinc-50 border-zinc-300 text-zinc-900 focus:bg-white"
              }`}
            />

            {/* Actions button block matching requirement: Two clear buttons! */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleEncryptData}
                className="w-full py-3 px-4 rounded-xl font-display font-semibold text-xs text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-blue-500/10"
              >
                <Lock className="h-4 w-4 text-blue-200" />
                Mã hóa Khóa công khai
              </button>

              <button
                type="button"
                onClick={handleDecryptData}
                className="w-full py-3 px-4 rounded-xl font-display font-semibold text-xs text-white bg-gradient-to-r from-pink-600 to-rose-600 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-pink-500/10"
              >
                <Unlock className="h-4 w-4 text-pink-200" />
                Giải mã Khóa cá nhân
              </button>
            </div>

            {processingError && (
              <div className="p-3 bg-red-950/20 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-start gap-2 mt-1">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{processingError}</span>
              </div>
            )}

            {/* Output area container */}
            <AnimatePresence mode="wait">
              {outputText && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className={`p-5 rounded-2xl border flex flex-col gap-3 relative mt-1 ${
                    isDark ? "bg-zinc-950/50 border-emerald-500/10" : "bg-zinc-50 border-zinc-200 text-zinc-800"
                  }`}
                >
                  <div className="flex justify-between items-center border-b border-zinc-500/10 pb-2">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#10b981] font-bold">KẾT QUẢ ĐẦU RA MÃ HÓA / GIẢI MÃ</span>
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
                    isDark ? "bg-zinc-950 text-emerald-400 border border-zinc-900" : "bg-white text-emerald-800 border border-zinc-200"
                  }`}>
                    {outputText}
                  </div>

                  {/* If Data Type is Password AND Output is ENCRYPTED, show AI Evaluation button */}
                  {dataType === "password" && (
                    <div className="pt-2 border-t border-zinc-850 flex flex-col gap-3">
                      <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                        <Info className="h-3.5 w-3.5" />
                        <span>Mật khẩu của bạn đã được mã hóa RSA thành công. Tiếp theo hãy gửi mật khẩu nguyên để AI thẩm định.</span>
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
                            Đang gửi tới Gemini AI...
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
                  <div className="flex justify-between items-center border-b border-zinc-800/40 pb-3 flex-wrap gap-2">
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

                  <div className="space-y-2 border-t border-zinc-800/40 pt-2">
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

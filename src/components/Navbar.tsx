import { AppTab } from "../types";
import { ShieldCheck, Cpu, KeyRound, Sun, Moon } from "lucide-react";
import { motion } from "motion/react";

interface NavbarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  theme: "dark" | "light";
  toggleTheme: () => void;
}

export default function Navbar({ activeTab, setActiveTab, theme, toggleTheme }: NavbarProps) {
  const isDark = theme === "dark";

  const tabs = [
    { id: "home" as AppTab, label: "Trang Chủ", icon: Cpu, desc: "Trang chủ ứng dụng" },
    { id: "playfair" as AppTab, label: "Playfair", icon: KeyRound, desc: "Mã hóa & Giải mã cổ điển Playfair" },
    { id: "rsa" as AppTab, label: "RSA", icon: ShieldCheck, desc: "Mã hóa & Giải mã khóa bất đối xứng" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 pt-4 md:px-8">
      <div className={`mx-auto max-w-7xl rounded-2xl px-6 py-4 flex items-center justify-between transition-all duration-300 ${
        isDark ? "glass-panel-heavy" : "bg-white/90 border border-zinc-200/80 shadow-md backdrop-blur-md text-zinc-800"
      }`}>
        {/* Brand Logo and Title */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab("home")}>
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 via-purple-600 to-pink-500 shadow-lg shadow-blue-500/20">
            <ShieldCheck className="h-5 w-5 text-white animate-pulse" />
            <div className="absolute inset-0 rounded-xl bg-white/20 blur-[2px]" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-white md:text-xl flex items-center gap-1">
              <span className={isDark ? "text-white" : "text-zinc-900"}>CRYPTO</span>
              <span className="font-extralight text-blue-500">x AI</span>
            </h1>
            <p className="text-[9px] uppercase tracking-widest text-zinc-500 font-mono hidden sm:block">
              BẢO MẬT &amp; TRÍ TUỆ NHÂN TẠO
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 md:gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="relative px-3 py-2 md:px-5 md:py-2.5 rounded-xl text-xs md:text-sm font-medium transition-all duration-300 flex items-center gap-2 group cursor-pointer"
                id={`nav-tab-${tab.id}`}
              >
                {/* Visual highlight block underneath active tab */}
                {isActive && (
                  <motion.div
                    layoutId="active-nav-pill"
                    className={`absolute inset-0 border rounded-xl ${
                      isDark ? "bg-zinc-800/60 border-zinc-700/50" : "bg-zinc-100 border-zinc-300/60"
                    }`}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}

                {/* Vertical colored dot indicator */}
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.9)]" />
                )}

                <Icon
                  className={`h-4 w-4 relative z-10 transition-colors duration-300 ${
                    isActive
                      ? "text-blue-500"
                      : "text-zinc-400 group-hover:text-zinc-500"
                  }`}
                />
                <span
                  className={`relative z-10 font-sans transition-colors duration-200 ${
                    isActive
                      ? isDark ? "text-white font-semibold" : "text-zinc-950 font-semibold"
                      : isDark ? "text-zinc-400 group-hover:text-zinc-200" : "text-zinc-500 group-hover:text-zinc-850"
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Theme + Status badge component */}
        <div className="flex items-center gap-3.5">
          {/* Elegant Theme toggle switch */}
          <button
            onClick={toggleTheme}
            className={`p-2.5 rounded-xl border transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center ${
              isDark 
                ? "bg-zinc-900/60 border-zinc-800 text-yellow-400 hover:border-zinc-750 hover:bg-zinc-900" 
                : "bg-zinc-50 border-zinc-200 text-indigo-600 hover:bg-zinc-100"
            }`}
            id="theme-toggle-btn"
            title={isDark ? "Chuyển sang Giao diện Sáng (Light Theme)" : "Chuyển sang Giao diện Tối (Dark Theme)"}
          >
            {isDark ? (
              <Sun className="h-4 w-4 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)] animate-spin-slow" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <div className="hidden lg:flex flex-col items-end">
            <span className="text-[10px] font-mono text-emerald-400 font-medium flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              CRYPTO ENGINE ONLINE
            </span>
            <span className="text-[9px] text-zinc-500 font-mono">FIPS 140-3 COMPLIANT</span>
          </div>
        </div>
      </div>
    </header>
  );
}

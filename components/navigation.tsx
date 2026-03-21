// Placeholder Rocket icon. Replace with actual icon as needed.
const Rocket = ({ className = "", style = {} }) => <span className={className} style={style}>🚀</span>;
// Placeholder Sun and Moon icons. Replace with actual icons as needed.
const Sun = ({ className = "", style = {} }) => <span className={className} style={style}>☀️</span>;
const Moon = ({ className = "", style = {} }) => <span className={className} style={style}>🌙</span>;
// Placeholder Languages icon. Replace with actual icon as needed.
const Languages = ({ className = "", style = {} }) => <span className={className} style={style}>🌐</span>;
// Placeholder navItems array. Replace with actual navigation items as needed.
const navItems = [
  {
    href: "/",
    icon: ({ className = "", style = {} }) => <span className={className} style={style}>🏠</span>,
    labelKey: "home"
  },
  {
    href: "/artist",
    icon: ({ className = "", style = {} }) => <span className={className} style={style}>🎵</span>,
    labelKey: "artist"
  },
  {
    href: "/opus",
    icon: ({ className = "", style = {} }) => <span className={className} style={style}>🚀</span>,
    labelKey: "opus"
  }
];
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "../contexts/theme-context";
import { useLanguage } from "../contexts/language-context";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
function AnimatedToggleButton() {
  const [animationsEnabled, setAnimationsEnabled] = useState(true);

  useEffect(() => {
    const handler = () => setAnimationsEnabled((v) => !v);
    window.addEventListener('toggleAnimations', handler);
    return () => window.removeEventListener('toggleAnimations', handler);
  }, []);

  // Sync state with KineticTypography
  const handleToggle = () => {
    window.dispatchEvent(new CustomEvent('toggleAnimations'));
  };

  return (
    <motion.button
      onClick={handleToggle}
      className={`relative h-10 px-3 rounded-full backdrop-blur-xl border border-border/50 flex items-center justify-center gap-1.5 transition-colors ${animationsEnabled ? "bg-green-500 text-white shadow-[0_0_16px_4px_rgba(34,197,94,0.4)]" : "bg-secondary/50 text-foreground"}`}
      whileHover={{ scale: 1.05, rotate: 10 }}
      whileTap={{ scale: 0.95 }}
      aria-label="Toggle Animations"
      animate={animationsEnabled ? { boxShadow: "0 0 24px 4px rgba(34,197,94,0.5)" } : { boxShadow: "none" }}
    >
      {animationsEnabled ? (
        <motion.div
          key="on"
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0, rotate: 90 }}
          transition={{ duration: 0.2 }}
        >
          <Rocket className="h-4 w-4 animate-spin-slow" />
        </motion.div>
      ) : (
        <motion.div
          key="off"
          initial={{ scale: 0, rotate: 90 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0, rotate: -90 }}
          transition={{ duration: 0.2 }}
        >
          <Rocket className="h-4 w-4 opacity-50 grayscale" />
        </motion.div>
      )}
      <AnimatePresence mode="wait">
        <motion.span
          key={animationsEnabled ? "on" : "off"}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.15 }}
          className="text-xs font-medium uppercase"
        >
          {animationsEnabled ? "Animations On" : "Animations Off"}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

function Navigation() {
  const pathname = usePathname()
  const { theme, toggleTheme, routeTheme } = useTheme()
  const { language, toggleLanguage, t } = useLanguage()

  const logoLabel =
    routeTheme === "opus"
      ? "Opus Studio"
      : routeTheme === "artist"
      ? "113xA"
      : routeTheme === "studies"
      ? t("nav.studies")
      : routeTheme === "venturelab"
      ? "Venture Lab"
      : "Portfolio"

  const logoLetter =
    routeTheme === "opus"
      ? "O"
      : routeTheme === "artist"
      ? "X"
      : routeTheme === "studies"
      ? "U"
      : routeTheme === "venturelab"
      ? "V"
      : "P"

  const logoBorderRadius =
    routeTheme === "artist"
      ? "0px"
      : routeTheme === "opus"
      ? "6px"
      : routeTheme === "studies"
      ? "4px"
      : routeTheme === "venturelab"
      ? "12px"
      : "8px"

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
    >
      <nav className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="group relative">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2"
            >
              <div className="relative h-8 w-8">
                <motion.div
                  className="absolute inset-0 rounded-lg bg-foreground"
                  animate={{
                    borderRadius: logoBorderRadius
                  }}
                  transition={{ duration: 0.5 }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-background font-bold text-sm">
                  {logoLetter}
                </span>
              </div>
              <AnimatePresence mode="wait">
                <motion.span
                  key={routeTheme}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className={`font-medium text-foreground hidden sm:block ${
                    routeTheme === "artist" ? "font-mono uppercase tracking-widest text-xs" : ""
                  }`}
                >
                  {logoLabel}
                </motion.span>
              </AnimatePresence>
            </motion.div>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-1 rounded-full bg-secondary/50 backdrop-blur-xl p-1 border border-border/50">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              const Icon = item.icon

              return (
                <Link key={item.href} href={item.href}>
                  <motion.div
                    className={`relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                    }`}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          layoutId="nav-pill"
                          className="absolute inset-0 rounded-full bg-primary"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        />
                      )}
                    </AnimatePresence>
                    <motion.span
                      className="relative z-10"
                      animate={{ color: isActive ? "var(--primary)" : "var(--muted-foreground)" }}
                      whileHover={{ color: "var(--primary)" }}
                      transition={{ duration: 0.2 }}
                    >
                      <Icon className="h-4 w-4" style={{ verticalAlign: "middle" }} />
                    </motion.span>
                    <motion.span
                      className="relative z-10 hidden sm:block"
                      animate={{ color: isActive ? "var(--primary)" : "var(--muted-foreground)" }}
                      whileHover={{ color: "var(--primary)" }}
                      transition={{ duration: 0.2 }}
                    >
                      {t(item.labelKey)}
                    </motion.span>
                  </motion.div>
                </Link>
              )
            })}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* Language Toggle */}
            <motion.button
              onClick={toggleLanguage}
              className="relative h-10 px-3 rounded-full bg-secondary/50 backdrop-blur-xl border border-border/50 flex items-center justify-center gap-1.5 text-foreground hover:bg-secondary transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label={`Switch to ${language === "en" ? "French" : "English"}`}
            >
              <Languages className="h-4 w-4" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={language}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.15 }}
                  className="text-xs font-medium uppercase"
                >
                  {language}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            {/* Animated Custom Button */}
            <AnimatedToggleButton />

            {/* Theme Toggle */}
            <motion.button
              onClick={toggleTheme}
              className="relative h-10 w-10 rounded-full bg-secondary/50 backdrop-blur-xl border border-border/50 flex items-center justify-center text-foreground hover:bg-secondary transition-colors"
              whileHover={{ scale: 1.1, rotate: 15 }}
              whileTap={{ scale: 0.9 }}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              <AnimatePresence mode="wait">
                {theme === "dark" ? (
                  <motion.div
                    key="sun"
                    initial={{ rotate: -90, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    exit={{ rotate: 90, scale: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Sun className="h-5 w-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="moon"
                    initial={{ rotate: 90, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    exit={{ rotate: -90, scale: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Moon className="h-5 w-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </nav>
    </motion.header>
  );
}
export default Navigation;
    
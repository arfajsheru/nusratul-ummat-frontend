import { createContext, useContext, useState } from "react";

export interface Theme {
  bg: string;
  surface: string;
  accent: string;
  accentDark: string;
  primary: string;
  secondary: string;
  border: string;
  headerBg: string;
  success: string;
  warning: string;
  error: string;
}

export const LIGHT: Theme = {
  bg: "#FFFFFF",
  surface: "#F7F7F7",
  accent: "#EEC1A0",
  accentDark: "#C9915A",
  primary: "#000000",
  secondary: "#000000",
  border: "#E5E5E5",
  headerBg: "#1A1A1A",
  success: "#16A34A",
  warning: "#F59E0B",
  error: "#EF4444",
};

export const DARK: Theme = {
  bg: "#121212",
  surface: "#1C1C1C",
  accent: "#EEC1A0",
  accentDark: "#C9915A",
  primary: "#FFFFFF",
  secondary: "#A1A1A1",
  border: "#2A2A2A",
  headerBg: "#0A0A0A",
  success: "#16A34A",
  warning: "#F59E0B",
  error: "#EF4444",
};

interface ThemeContextValue {
  isDark: boolean;
  setIsDark: (val: boolean) => void;
  theme: Theme;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const theme = isDark ? DARK : LIGHT;
  return (
    <ThemeContext.Provider value={{ isDark, setIsDark, theme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}

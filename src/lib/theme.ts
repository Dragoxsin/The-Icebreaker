export type ThemeId = "mocha" | "espresso_dark" | "roasted_latte" | "cinnamon";

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  tagline: string;
  dotColor: string;
  bgClass: string;
  textClass: string;
  cardClass: string;
  borderClass: string;
  primaryClass: string;
  primaryHoverClass: string;
  secondaryBgClass: string;
  accentTextClass: string;
  badgeClass: string;
  cssVars: {
    bg: string;
    card: string;
    text: string;
    primary: string;
    primaryHover: string;
    border: string;
    secondaryBg: string;
  };
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  mocha: {
    id: "mocha",
    name: "Mocha Espresso",
    tagline: "Warm oat canvas & deep roasted chocolate",
    dotColor: "#6E432A",
    bgClass: "bg-[#F7F2EC]",
    textClass: "text-[#2C1E16]",
    cardClass: "bg-white",
    borderClass: "border-[#D8C9B9]",
    primaryClass: "bg-[#6E432A] text-white",
    primaryHoverClass: "hover:bg-[#52311C]",
    secondaryBgClass: "bg-[#EFE4D6]",
    accentTextClass: "text-[#6E432A]",
    badgeClass: "bg-[#EFE4D6] text-[#6E432A] border-[#D8C9B9]",
    cssVars: {
      bg: "#F7F2EC",
      card: "#FFFFFF",
      text: "#2C1E16",
      primary: "#6E432A",
      primaryHover: "#52311C",
      border: "#D8C9B9",
      secondaryBg: "#EFE4D6",
    },
  },
  espresso_dark: {
    id: "espresso_dark",
    name: "Dark Espresso",
    tagline: "Deep cocoa velvet & warm amber glow",
    dotColor: "#D49B6A",
    bgClass: "bg-[#1F140E]",
    textClass: "text-[#F5ECE1]",
    cardClass: "bg-[#2A1D16]",
    borderClass: "border-[#3D2B1E]",
    primaryClass: "bg-[#D49B6A] text-[#1F140E]",
    primaryHoverClass: "hover:bg-[#B87F50]",
    secondaryBgClass: "bg-[#3D2B1E]/70",
    accentTextClass: "text-[#D49B6A]",
    badgeClass: "bg-[#3D2B1E] text-[#D49B6A] border-[#54392B]",
    cssVars: {
      bg: "#1F140E",
      card: "#2A1D16",
      text: "#F5ECE1",
      primary: "#D49B6A",
      primaryHover: "#B87F50",
      border: "#3D2B1E",
      secondaryBg: "#3D2B1E",
    },
  },
  roasted_latte: {
    id: "roasted_latte",
    name: "Roasted Latte",
    tagline: "Creamy latte foam & rich chestnut brown",
    dotColor: "#8C5338",
    bgClass: "bg-[#FAF4EC]",
    textClass: "text-[#362317]",
    cardClass: "bg-white",
    borderClass: "border-[#E5D8C8]",
    primaryClass: "bg-[#8C5338] text-white",
    primaryHoverClass: "hover:bg-[#734129]",
    secondaryBgClass: "bg-[#F2E6D8]",
    accentTextClass: "text-[#8C5338]",
    badgeClass: "bg-[#F2E6D8] text-[#8C5338] border-[#E5D8C8]",
    cssVars: {
      bg: "#FAF4EC",
      card: "#FFFFFF",
      text: "#362317",
      primary: "#8C5338",
      primaryHover: "#734129",
      border: "#E5D8C8",
      secondaryBg: "#F2E6D8",
    },
  },
  cinnamon: {
    id: "cinnamon",
    name: "Cinnamon Sand",
    tagline: "Warm cinnamon spices & mahogany undertones",
    dotColor: "#A05A2C",
    bgClass: "bg-[#F5ECE1]",
    textClass: "text-[#2E1C12]",
    cardClass: "bg-white",
    borderClass: "border-[#DFCDBC]",
    primaryClass: "bg-[#A05A2C] text-white",
    primaryHoverClass: "hover:bg-[#82461F]",
    secondaryBgClass: "bg-[#EBDBCB]",
    accentTextClass: "text-[#A05A2C]",
    badgeClass: "bg-[#EBDBCB] text-[#A05A2C] border-[#DFCDBC]",
    cssVars: {
      bg: "#F5ECE1",
      card: "#FFFFFF",
      text: "#2E1C12",
      primary: "#A05A2C",
      primaryHover: "#82461F",
      border: "#DFCDBC",
      secondaryBg: "#EBDBCB",
    },
  },
};

export function applyThemeCssVars(themeId: ThemeId) {
  const theme = THEMES[themeId] || THEMES.mocha;
  const root = document.documentElement;
  root.style.setProperty("--gb-bg", theme.cssVars.bg);
  root.style.setProperty("--gb-card", theme.cssVars.card);
  root.style.setProperty("--gb-text", theme.cssVars.text);
  root.style.setProperty("--gb-primary", theme.cssVars.primary);
  root.style.setProperty("--gb-primary-hover", theme.cssVars.primaryHover);
  root.style.setProperty("--gb-border", theme.cssVars.border);
  root.style.setProperty("--gb-secondary-bg", theme.cssVars.secondaryBg);
}

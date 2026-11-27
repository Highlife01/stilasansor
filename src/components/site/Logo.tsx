import React from "react";
import stillLogoLight from "@/assets/still-logo-light.png";
import stillLogoDark from "@/assets/still-logo-dark.png";

export interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  theme?: "dark" | "light" | "auto";
  variant?: "dark" | "light" | "auto";
  showSubtitle?: boolean;
  layout?: "horizontal" | "stacked";
}

export const StillAsansorMark: React.FC<{
  className?: string;
  isDarkBg?: boolean;
}> = ({ className = "h-10 w-auto", isDarkBg = false }) => {
  return (
    <img
      src={isDarkBg ? stillLogoDark : stillLogoLight}
      alt="Stil Asansör Resmi Logosu"
      className={`object-contain select-none ${className}`}
      loading="eager"
      decoding="sync"
    />
  );
};

export const Logo: React.FC<LogoProps> = ({
  className = "",
  size = "md",
  theme,
  variant,
  showSubtitle = false,
  layout = "horizontal",
}) => {
  const resolvedTheme = theme ?? variant ?? "auto";
  const isDarkBg = resolvedTheme === "dark";

  const imgHeightClasses = {
    sm: "h-9 w-auto",
    md: "h-11 sm:h-12 w-auto",
    lg: "h-14 sm:h-16 w-auto",
    xl: "h-16 sm:h-20 w-auto",
  };

  if (layout === "stacked") {
    return (
      <div className={`inline-flex flex-col items-center select-none ${className}`}>
        <StillAsansorMark className={imgHeightClasses[size]} isDarkBg={isDarkBg} />
        {showSubtitle && (
          <span
            className={`mt-1.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
              isDarkBg ? "text-amber-400" : "text-amber-700"
            }`}
          >
            Montaj • Bakım • Revizyon
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <StillAsansorMark
        className={`${imgHeightClasses[size]} shrink-0 transition-transform duration-200 group-hover:scale-[1.03]`}
        isDarkBg={isDarkBg}
      />

      {showSubtitle && (
        <div className="hidden xl:flex flex-col justify-center border-l border-slate-200/80 pl-3">
          <span
            className={`text-[10px] font-extrabold uppercase tracking-[0.14em] leading-tight ${
              isDarkBg ? "text-white" : "text-slate-900"
            }`}
          >
            STİLL ASANSÖRLERİ®
          </span>
          <span
            className={`mt-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] leading-none ${
              isDarkBg ? "text-amber-400" : "text-amber-700"
            }`}
          >
            1972’den Günümüze • Kaliteyi Zirveye Taşıyoruz
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;

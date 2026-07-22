import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  variant?: "light" | "dark";
  showSlogan?: boolean;
}

export function BrandLogo({ className, variant = "dark", showSlogan = false }: BrandLogoProps) {
  const isLight = variant === "light";
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex items-baseline gap-1">
        <span
          className={cn(
            "font-display text-2xl font-extrabold tracking-tight",
            isLight ? "text-white" : "text-foreground",
          )}
        >
          Hoje
        </span>
        <span
          className="font-display text-2xl font-extrabold tracking-tight"
          style={{
            background: "var(--gradient-primary)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          pode
        </span>
        <span
          className={cn(
            "font-display text-2xl font-extrabold",
            isLight ? "text-white/80" : "text-purple",
          )}
        >
          ?
        </span>
      </div>
      {showSlogan && (
        <span
          className={cn(
            "mt-1 text-xs font-medium tracking-wide",
            isLight ? "text-white/70" : "text-muted-foreground",
          )}
        >
          Suas finanças, suas decisões.
        </span>
      )}
    </div>
  );
}

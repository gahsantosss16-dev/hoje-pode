import mascotSrc from "@/assets/mascot.png";
import { cn } from "@/lib/utils";

interface MascotProps {
  className?: string;
  glow?: boolean;
  float?: boolean;
  size?: number;
}

export function Mascot({ className, glow = true, float = true, size = 240 }: MascotProps) {
  return (
    <div className={cn("relative inline-block", className)} style={{ width: size, height: size }}>
      {glow && (
        <div
          aria-hidden
          className="glow-pulse absolute inset-0 rounded-full blur-3xl"
          style={{ background: "var(--gradient-primary)", opacity: 0.5 }}
        />
      )}
      <img
        src={mascotSrc}
        alt="Mascote do Hoje pode? — personagem verde reflexivo"
        width={size}
        height={size}
        className={cn("relative z-10 h-full w-full object-contain drop-shadow-2xl", float && "mascot-float")}
      />
    </div>
  );
}

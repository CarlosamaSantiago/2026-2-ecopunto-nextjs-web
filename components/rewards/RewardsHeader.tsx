import { Award } from "lucide-react";
import { levelProgress } from "@/lib/rewards";
import { formatPoints } from "@/lib/utils";

// recuadro verde: saldo, nivel y barra hacia el siguiente nivel
export function RewardsHeader({ points }: { points: number }) {
  // calcula el nivel y el porcentaje
  const level = levelProgress(points);
  // texto debajo de la barra
  const nextText = level.next
    ? `Te faltan ${formatPoints(level.pointsToNext)} para ${level.next}`
    : "¡Llegaste al nivel más alto!";
  return (
    <section aria-label="Mis EcoPuntos" className="bg-brand-700 rounded-card p-5 text-white">
      <p className="text-sm text-white/80">Tus EcoPuntos</p>
      <p className="font-serif text-4xl font-bold">{formatPoints(points)}</p>
      <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold">
        <Award className="size-4" aria-hidden /> Nivel {level.name}
      </p>
      <div
        role="progressbar"
        aria-label="Progreso al siguiente nivel"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={level.percent}
        className="mt-3 h-2 overflow-hidden rounded-full bg-white/20"
      >
        <div className="bg-brand-300 h-full rounded-full" style={{ width: `${level.percent}%` }} />
      </div>
      <p className="mt-2 text-xs text-white/80">{nextText}</p>
    </section>
  );
}

import { BatteryMedium, Droplet, Smartphone, Waves } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { formatLiters } from "@/lib/rewards";
import { formatPoints } from "@/lib/utils";
import type { RewardsSummary } from "@/types/api";

// "tu impacto": 4 cuadros con los datos que calcula el backend
export function ImpactGrid({ impact }: { impact: RewardsSummary["impact"] }) {
  // un cuadro por cada dato
  const tiles = [
    {
      label: "Pilas recicladas",
      value: formatPoints(impact.batteries),
      icon: BatteryMedium,
      tone: "text-battery",
    },
    { label: "Litros de aceite", value: formatPoints(impact.oilLiters), icon: Droplet, tone: "text-oil" },
    {
      label: "Electrónicos",
      value: formatPoints(impact.electronics),
      icon: Smartphone,
      tone: "text-electronic",
    },
    {
      label: "Agua protegida",
      value: formatLiters(impact.waterProtectedLiters),
      icon: Waves,
      tone: "text-electronic",
    },
  ];
  return (
    <section aria-labelledby="impact-title">
      <h2 id="impact-title" className="mb-3 text-lg font-semibold">
        Tu impacto
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map(({ label, value, icon: Icon, tone }) => (
          <li key={label}>
            <Card className="flex h-full flex-col gap-1">
              <Icon className={`size-5 ${tone}`} aria-hidden />
              <span className="text-xl font-bold">{value}</span>
              <span className="text-ink-500 text-xs">{label}</span>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}

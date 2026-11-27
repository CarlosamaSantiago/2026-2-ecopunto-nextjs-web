import { Construction } from "lucide-react";
import { Card } from "@/components/ui/Card";

/**
 * Placeholder de pantallas pendientes. Muestra el dueño, el frame del Figma
 * y la lista de tareas. 🗑️ BÓRRENLO de la página cuando la implementen.
 */
export function TodoScreen({
  owner,
  figma,
  tasks,
}: {
  owner: "Santiago" | "Joshua" | "María José";
  figma: string;
  tasks: string[];
}) {
  return (
    <Card className="bg-sand/60 border-dashed">
      <div className="text-ink-700 flex items-center gap-2 text-sm font-semibold">
        <Construction className="text-oil size-4" aria-hidden />
        En construcción · 👤 {owner}
      </div>
      <p className="text-ink-500 mt-1 text-xs">Figma: {figma}</p>
      <ul className="text-ink-700 mt-3 list-disc space-y-1 pl-5 text-sm">
        {tasks.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </Card>
  );
}

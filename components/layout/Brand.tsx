import { Leaf, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

/** Logo de EcoPunto (pin + hoja), como en la pantalla de bienvenida del Figma. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "bg-cream text-brand-700 relative grid size-20 place-items-center rounded-3xl shadow-lg",
        className,
      )}
    >
      <MapPin className="size-10" strokeWidth={2.2} aria-hidden />
      <Leaf className="text-brand-500 absolute right-4 bottom-4 size-5" aria-hidden />
    </span>
  );
}

export function BrandName({ className }: { className?: string }) {
  return <span className={cn("font-serif font-bold", className)}>EcoPunto</span>;
}

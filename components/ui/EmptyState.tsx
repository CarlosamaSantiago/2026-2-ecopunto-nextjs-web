import type { ReactNode } from "react";
import { Leaf } from "lucide-react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-card border-line flex flex-col items-center gap-3 border border-dashed bg-white px-6 py-10 text-center">
      <span className="bg-brand-50 text-brand-700 grid size-12 place-items-center rounded-full">
        <Leaf className="size-6" aria-hidden />
      </span>
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="text-ink-500 max-w-xs text-sm">{description}</p>}
      {action}
    </div>
  );
}

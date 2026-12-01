"use client";

import { useCallback, useState, useTransition } from "react";
import { toast } from "sonner";
import { Pencil, Trash2, X } from "lucide-react";
import { deleteCategoryAction } from "@/app/(admin)/admin/actions";
import { Button } from "@/components/ui/Button";
import { Badge, Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { WasteCategory } from "@/types/api";
import { CATEGORY_ICONS, CategoryForm } from "./CategoryForm";

/** 👤 Santiago — Una categoría con edición en línea y desactivación confirmada. */
export function CategoryRow({ category }: { category: WasteCategory }) {
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const close = useCallback(() => setEditing(false), []);
  const icon = CATEGORY_ICONS.find((i) => i.value === category.icon)?.label.split(" ")[0] ?? "♻️";

  const remove = () =>
    startTransition(async () => {
      const result = await deleteCategoryAction(category.id);
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });

  return (
    <li>
      <Card className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="bg-brand-50 grid size-11 shrink-0 place-items-center rounded-xl text-xl"
          >
            {icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">
              {category.name} <span className="text-ink-500 text-xs font-normal">/{category.slug}</span>
            </p>
            <p className="text-ink-500 text-sm">{category.description}</p>
          </div>
          <Badge tone="brand">+{category.pointsReward} pts</Badge>
        </div>

        {editing ? (
          <div className="border-line border-t pt-4">
            <CategoryForm category={category} onDone={close} />
          </div>
        ) : (
          <p className="text-ink-700 bg-cream rounded-xl px-3 py-2 text-sm">
            {category.deliveryInstructions}
          </p>
        )}

        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            icon={editing ? <X className="size-4" /> : <Pencil className="size-4" />}
            onClick={() => setEditing((e) => !e)}
          >
            {editing ? "Cancelar" : "Editar"}
          </Button>
          <ConfirmDialog
            title={`¿Desactivar "${category.name}"?`}
            description="Dejará de aparecer en la app. Las recolecciones y entregas que ya la usan se conservan."
            confirmLabel="Sí, desactivar"
            onConfirm={remove}
            trigger={(open) => (
              <Button
                variant="ghost"
                size="sm"
                loading={isPending}
                icon={<Trash2 className="size-4" />}
                onClick={open}
                className="text-danger hover:bg-danger-50"
              >
                Desactivar
              </Button>
            )}
          />
        </div>
      </Card>
    </li>
  );
}

"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

/**
 * 👤 Joshua — muestra un toast después de un redirect (ej. /admin/puntos?creado=1)
 * y limpia el parámetro de la URL para que no se repita al recargar.
 */
export function FlashToast({ message }: { message?: string }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!message) return;
    // id fijo: aunque el efecto corra dos veces (StrictMode), sonner muestra un solo toast
    toast.success(message, { id: `flash-${message}` });
    router.replace(pathname, { scroll: false });
  }, [message, pathname, router]);

  return null;
}

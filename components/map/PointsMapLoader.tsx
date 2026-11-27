"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Spinner";

/** Carga el mapa SOLO en el navegador (ssr: false). Úsenlo en las páginas. */
export const PointsMapLoader = dynamic(() => import("./PointsMap"), {
  ssr: false,
  loading: () => <Skeleton className="h-64 w-full" />,
});

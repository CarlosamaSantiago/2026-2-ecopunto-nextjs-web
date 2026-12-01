import type { Metadata } from "next";
import { CalendarClock, Clock, MapPin, Navigation, Phone, Truck } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { CategoryBadges, categoryStyle, TONE_ICON_CLASS } from "@/components/points/CategoryBadges";
import { VerifiedInfo } from "@/components/points/VerifiedInfo";
import { ButtonLink } from "@/components/ui/Button";
import { Badge, Card, VerifiedBadge } from "@/components/ui/Card";
import { getPoint } from "@/lib/api/points";
import { orNotFound } from "@/lib/api/not-found";
import { getOpenStatus, localDayAndMinutes, weeklySchedule } from "@/lib/points";
import { hasRole } from "@/lib/jwt";
import { requireUser } from "@/lib/session";
import { cn, formatPoints } from "@/lib/utils";

export const metadata: Metadata = { title: "Detalle del punto" };

/** 👤 Joshua — Figma: 04 Detalle · EcoAcopio San Fernando + Overlay ¿Qué significa Verificado? */
export default async function Page({ params }: PageProps<"/puntos/[id]">) {
  const user = await requireUser();
  const isCitizen = hasRole(user, "citizen");
  const { id } = await params;
  const point = await orNotFound(getPoint(id));

  const now = new Date();
  const status = getOpenStatus(point.openingHours, now);
  const today = localDayAndMinutes(now).day;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={point.name} subtitle={`${point.neighborhood} · ${point.city}`} backHref="/inicio" />

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {point.isVerified ? <VerifiedBadge /> : <Badge tone="neutral">Sin verificar</Badge>}
          <Badge tone={status.isOpen ? "brand" : "neutral"}>
            <Clock className="size-3.5" aria-hidden /> {status.label}
          </Badge>
        </div>
        {point.isVerified && <VerifiedInfo />}
        {point.description && <p className="text-ink-700 text-sm">{point.description}</p>}
        <p className="text-ink-700 flex items-start gap-2 text-sm">
          <MapPin className="text-ink-500 mt-0.5 size-4 shrink-0" aria-hidden />
          {point.address}, {point.neighborhood}, {point.city}
        </p>
        {point.phone && (
          <a
            href={`tel:${point.phone.replace(/\s/g, "")}`}
            className="text-brand-700 flex items-center gap-2 text-sm font-semibold"
          >
            <Phone className="size-4" aria-hidden /> {point.phone}
          </a>
        )}
      </section>

      <div className={cn("grid gap-3", isCitizen && "grid-cols-2")}>
        <ButtonLink
          href={`/puntos/${point.id}/como-llegar`}
          icon={<Navigation className="size-4" aria-hidden />}
        >
          Cómo llegar
        </ButtonLink>
        {/* agendar es solo del ciudadano */}
        {isCitizen && (
          <ButtonLink href="/agendar" variant="secondary" icon={<Truck className="size-4" aria-hidden />}>
            Recolección
          </ButtonLink>
        )}
      </div>

      <section aria-labelledby="receives-title" className="flex flex-col gap-3">
        <h2 id="receives-title" className="text-lg font-semibold">
          Qué recibe
        </h2>
        <CategoryBadges categories={point.categories} />
        {point.categories.map((c) => {
          const { Icon, tone } = categoryStyle(c.slug);
          return (
            <Card key={c.id} className="flex gap-3">
              <span
                className={cn("grid size-10 shrink-0 place-items-center rounded-full", TONE_ICON_CLASS[tone])}
              >
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold">{c.name}</h3>
                  <span className="text-brand-700 text-xs font-bold">
                    +{formatPoints(c.pointsReward)} EcoPuntos
                  </span>
                </div>
                <p className="text-ink-500 mt-1 text-sm">{c.deliveryInstructions}</p>
              </div>
            </Card>
          );
        })}
      </section>

      <section aria-labelledby="hours-title">
        <h2 id="hours-title" className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <CalendarClock className="size-5" aria-hidden /> Horario
        </h2>
        <Card className="p-0">
          <dl className="divide-line divide-y">
            {weeklySchedule(point.openingHours).map((d) => (
              <div
                key={d.day}
                className={cn(
                  "flex justify-between px-4 py-2.5 text-sm",
                  d.day === today && "bg-brand-50 font-semibold",
                )}
              >
                <dt>{d.name}</dt>
                <dd className={d.text === "Cerrado" ? "text-ink-500" : ""}>{d.text}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </section>
    </div>
  );
}

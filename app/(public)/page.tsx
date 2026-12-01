import { Gift, MapPin, Truck } from "lucide-react";
import { BrandMark, BrandName } from "@/components/layout/Brand";
import { ButtonLink } from "@/components/ui/Button";

/** Figma: "01 Bienvenida" ✅ lista */
const features = [
  { icon: MapPin, label: "Puntos autorizados" },
  { icon: Truck, label: "Recolección a domicilio" },
  { icon: Gift, label: "Recompensas" },
];

export default function WelcomePage() {
  return (
    <main className="bg-brand-700 relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden px-6 pt-20 pb-8 text-white md:max-w-none md:items-center md:justify-center md:py-16">
      {/* Círculos decorativos del Figma */}
      <span
        aria-hidden
        className="border-brand-300/60 absolute -top-24 -left-24 size-72 rounded-full border-[28px]"
      />
      <span
        aria-hidden
        className="border-brand-500/50 absolute top-24 -right-10 size-36 rounded-full border-[14px]"
      />
      <span aria-hidden className="bg-brand-900/60 absolute -right-24 -bottom-24 size-80 rounded-full" />

      <section className="relative flex w-full max-w-md flex-1 flex-col items-center text-center md:flex-none">
        <BrandMark className="mt-16 size-24" />
        <h1 className="mt-6 text-5xl text-white">
          <BrandName />
        </h1>
        <p className="mt-4 max-w-xs text-lg text-white/85">
          Recicla pilas, electrónicos y aceite usado en el punto correcto, cerca de ti.
        </p>

        <ul className="mt-10 grid w-full grid-cols-3 gap-3">
          {features.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex flex-col items-center gap-2 rounded-2xl bg-white/10 px-2 py-4 text-sm"
            >
              <Icon className="size-6" aria-hidden />
              {label}
            </li>
          ))}
        </ul>
      </section>

      <div className="relative mt-10 flex w-full max-w-md flex-col gap-3">
        <ButtonLink href="/registro" variant="light" size="lg" fullWidth>
          Comenzar
        </ButtonLink>
        <ButtonLink
          href="/login"
          variant="ghost"
          size="md"
          fullWidth
          className="text-white hover:bg-white/10"
        >
          Ya tengo cuenta
        </ButtonLink>
      </div>
    </main>
  );
}

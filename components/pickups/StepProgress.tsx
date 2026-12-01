// texto "paso 1 de 2" y barra de progreso
export function StepProgress({ step, total }: { step: number; total: number }) {
  // porcentaje de la barra
  const percent = Math.round((step / total) * 100);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-ink-500 text-sm font-semibold">
        Paso {step} de {total}
      </p>
      <div
        role="progressbar"
        aria-label="Progreso para agendar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={step}
        className="bg-sand h-2 overflow-hidden rounded-full"
      >
        <div className="bg-brand-700 h-full rounded-full transition-all" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

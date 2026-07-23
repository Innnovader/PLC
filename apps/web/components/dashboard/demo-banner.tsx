import { Info } from "lucide-react";

export function DemoBanner() {
  return (
    <div className="mx-4 mt-3 flex items-start gap-2 rounded-lg border border-liberal-red/30 bg-accent px-3 py-2 text-xs text-accent-foreground md:mx-6">
      <Info className="mt-0.5 size-3.5 shrink-0" />
      <p>
        Datos de demostración con fines de desarrollo de interfaz. Los nombres, cifras y
        declaraciones son ficticios. En producción, cada registro debe provenir del pipeline de
        ingestión (<code className="font-mono">services/scraper</code>) con fuente verificable.
      </p>
    </div>
  );
}

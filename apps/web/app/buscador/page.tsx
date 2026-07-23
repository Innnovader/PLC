import { Header } from "@/components/layout/header";
import { DemoBanner } from "@/components/dashboard/demo-banner";
import { SearchPanel } from "@/components/buscador/search-panel";

export default function BuscadorPage() {
  return (
    <>
      <Header
        title="Buscador Inteligente y Archivo Documental"
        description="Búsqueda semántica (RAG) sobre noticias, tweets, alertas de control y proyectos de ley"
      />
      <DemoBanner />
      <main className="flex-1 space-y-4 overflow-y-auto p-4 md:p-6">
        <SearchPanel />
      </main>
    </>
  );
}

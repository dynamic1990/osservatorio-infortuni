import { getInailView } from "@/lib/inail-infortuni";
import { getIndiceIncidenza } from "@/lib/indice-incidenza";
import type { TrendDati } from "@/components/home/home-trend-panel";

// Dati del grafico di andamento, calcolati sul server. Il pannello e' client
// solo per i pulsanti (periodo e metrica); se chiamasse getInailView() da li'
// trascinerebbe i contratti zod nel bundle di ogni pagina che lo usa.
export function getTrendDati(): TrendDati {
  return {
    annuale: getIndiceIncidenza().nazionale.map((n) => ({
      anno: n.anno,
      denunce: n.casi,
      indice: n.indice,
    })),
    mensile: getInailView().viste.serieMensile.map((m) => ({ key: m.key, casi: m.casi })),
  };
}

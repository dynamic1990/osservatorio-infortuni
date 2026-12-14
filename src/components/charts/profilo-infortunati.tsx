"use client";

import { useState } from "react";
import { getMultidimensionaleData } from "@/lib/multidimensionale";
import { FiltroModalita, type ModalitaState } from "./filtro-modalita";
import { NotaGrafico } from "./nota-grafico";
import { SerieAnagrafica } from "./serie-anagrafica";
import { SeriePratiche } from "./serie-pratiche";

// Un solo pannello di controllo in cima, e sotto due sezioni che tengono
// argomenti diversi separati.
//
// Prima c'erano cinque filtri che agivano su un unico riquadro: gestione
// assicurativa, esito, indennizzo, luogo di nascita, mezzo di trasporto.
// Cinque domande diverse sullo stesso grafico, e il risultato era che nessuna
// si leggeva bene: cambiare "luogo di nascita" cambiava il significato
// dell'asse senza che l'asse lo dicesse.
//
// Ora: l'anagrafica (chi si infortuna) sta con l'anagrafica, la pratica
// (cosa succede alla denuncia) sta con la pratica. Tutti i grafici hanno
// 2020-2025 sull'asse X, cosi' l'occhio confronta sempre lo stesso periodo.
export function ProfiloInfortunati() {
  const d = getMultidimensionaleData();
  const [modalita, setModalita] = useState<ModalitaState>({ lavoro: true, itinere: true });
  const anni = d.anniDisponibili;

  return (
    <div style={{ display: "grid", gap: "var(--space-6)" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "var(--space-2)",
        }}
      >
        <FiltroModalita value={modalita} onChange={setModalita} size="sm" />
      </div>

      <section className="tema-panel" id="anagrafica">
        <div className="tema-panel-head">
          <h2>Anagrafica degli infortunati</h2>
          <p>
            Chi si infortuna: uomini e donne, e in che fascia d&apos;età. Ogni barra è un anno
            dal 2020 al 2025, così la composizione si legge nel tempo e non solo nell&apos;ultimo
            anno pubblicato. Si può separare lavoro e itinere: la fascia 0-14 esiste solo per gli
            incidenti in itinere, dove rientrano i figli a bordo del mezzo.
          </p>
        </div>
        <SerieAnagrafica modalita={modalita} anni={anni} />
        <NotaGrafico titolo="Perché le fasce centrali contano più casi">
          <p>
            Le fasce centrali concentrano più casi perché è lì che sta la maggior parte della forza
            lavoro, non perché quel lavoro sia più pericoloso: per dirlo servirebbe il denominatore
            degli occupati per classe d&apos;età, che questa fonte non ha.
          </p>
        </NotaGrafico>
      </section>

      <section className="tema-panel" id="pratica">
        <div className="tema-panel-head">
          <h2>Che fine fa la pratica</h2>
          <p>
            Una denuncia non è un risarcimento. Il primo grafico dice quante pratiche vengono
            riconosciute, respinte o restano aperte; il secondo dice cosa viene effettivamente
            pagato. Sono quote sul totale dell&apos;anno, non numeri assoluti: il volume delle
            pratiche cambia di anno in anno, e una percentuale rende i due grafici confrontabili
            senza dover normalizzare a mente.
          </p>
        </div>
        <SeriePratiche modalita={modalita} anni={anni} />
        <NotaGrafico titolo="Perché nel 2025 i riconoscimenti calano">
          <p>
            Nel 2025 la quota di pratiche ancora in istruttoria sale molto: molte posizioni non sono
            ancora definite, quindi la quota dei riconosciuti scende senza che sia cambiato il merito.
            Il secondo grafico va letto con questa cautela, non come un calo di tutele.
          </p>
        </NotaGrafico>
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { metaPagina } from "@/lib/seo";
import { PageHero } from "@/components/ui/page-hero";
import { ConsentPreferences } from "@/components/consent/consent-preferences";
import { LinkCorrelati } from "@/components/ui/link-correlati";

export const metadata: Metadata = metaPagina({
  percorso: "/privacy",
  titolo: "Privacy e cookie",
  descrizione:
    "Quali dati raccoglie Osservatorio Infortuni, quali cookie usa Google Analytics, come funziona Vercel Analytics e come cambiare o revocare il consenso.",
  tipo: "website",
});

const contatto = "salvati.damiano@gmail.com";

export default function PrivacyPage() {
  return (
    <div className="shell" style={{ paddingBottom: "var(--space-12)" }}>
      <PageHero
        eyebrow="Informativa · Cookie e analisi"
        titolo="Privacy e cookie"
        lede="Questo sito usa Google Analytics solo se accetti. Prima della scelta non parte nessuna richiesta verso Google. Vercel Analytics resta attivo senza cookie. Qui trovi cosa viene raccolto, per quanto tempo e come cambiare idea."
        meta={
          <>
            <span>Ultimo aggiornamento: 20 dicembre 2026</span>
            <span>Informativa breve, non consulenza legale</span>
          </>
        }
      />

      <div className="prose" style={{ maxWidth: "72ch", marginTop: "var(--space-6)" }}>
        <h2>Titolare del trattamento</h2>
        <p>
          Il titolare del trattamento è Damiano Salvati, che gestisce il progetto
          Osservatorio Infortuni. Per esercitare i diritti o chiedere informazioni:{" "}
          <a href={`mailto:${contatto}`}>{contatto}</a>.
        </p>

        <h2>Quali dati raccogliamo</h2>
        <p>
          Il sito non ha account, non chiede dati personali e non vende dati. Le misure
          tecniche sono tre:
        </p>
        <ul>
          <li>
            <strong>Google Analytics 4</strong> (identificativo <code>G-2YDDN3RN0K</code>),
            caricato solo dopo il consenso. Raccoglie pagine viste, durata della visita,
            provenienza, paese approssimativo, dispositivo e un identificativo casuale
            salvato in cookie. Non è usato per pubblicità o remarketing.
          </li>
          <li>
            <strong>Vercel Analytics</strong>, senza cookie e senza identificativo
            persistente. Conta le visite in forma aggregata (pagina, referrer, paese,
            dispositivo) e non ricostruisce il percorso di una persona.
          </li>
          <li>
            <strong>Contatore download delle schede</strong>. Per ogni scheda in PDF il
            sito conserva un solo numero intero dei file serviti, in Upstash Redis nella
            regione UE. Non registra chi scarica, non usa cookie né identificativi e non
            è collegato a Google Analytics: indica i file serviti, non le persone
            distinte. Per limitare gli abusi il server può trattare l&apos;indirizzo IP
            solo in modo temporaneo, senza salvarlo nel contatore; il trattamento si basa
            sul legittimo interesse alla sicurezza del sito (art. 6, par. 1, lett. f,
            GDPR). I log tecnici del server, tenuti da Vercel, restano come per qualsiasi
            sito.
          </li>
        </ul>

        <h2>Cookie di Google Analytics</h2>
        <p>
          Con il consenso, Google può scrivere i cookie <code>_ga</code> e{" "}
          <code>_ga_&lt;contenitore&gt;</code>, con durata di circa due anni, per distinguere
          un browser da un altro. Senza consenso questi cookie non vengono creati. Il sito
          non usa cookie di profilazione propri né cookie pubblicitari.
        </p>

        <h2>Base giuridica e conservazione</h2>
        <p>
          Google Analytics si basa sul tuo consenso, che puoi revocare in qualsiasi momento
          senza conseguenze sulla navigazione. Vercel Analytics è cookieless e serve a
          contare le visite in forma aggregata, senza ricostruire il percorso di una
          persona. Il contatore download delle schede non usa cookie e conserva solo numeri
          interi aggregati. Il trattamento temporaneo dell&apos;indirizzo IP per limitare
          gli abusi si basa sul legittimo interesse alla sicurezza del sito (art. 6, par. 1,
          lett. f, GDPR) e non entra nel contatore. I dati di Google sono conservati
          secondo la durata configurata nella proprietà (per impostazione predefinita 14
          mesi per gli eventi). I dati aggregati di Vercel sono conservati secondo le
          condizioni del
          fornitore. Il contatore delle schede è conservato per la durata del progetto o 24
          mesi.
        </p>

        <h2>Destinatari e trasferimenti</h2>
        <p>
          I dati di misurazione sono trattati da Google Ireland Ltd e Google LLC (Stati
          Uniti) e da Vercel Inc. (Stati Uniti), come fornitori tecnici. Il trasferimento
          avviene con le garanzie previste dai loro contratti (clausole contrattuali
          standard). Il contatore download delle schede è trattato da Upstash, fornitore
          tecnico con accordo sul trattamento dei dati e clausole contrattuali standard;
          il contatore è ospitato nella regione UE. Non comunichiamo i dati a nessun
          altro, salvo obbligo di legge.
        </p>

        <h2>I tuoi diritti</h2>
        <p>
          Puoi chiedere accesso, rettifica, cancellazione, limitazione, opposizione e
          portabilità dei dati, e revocare il consenso in qualsiasi momento, scrivendo a{" "}
          <a href={`mailto:${contatto}`}>{contatto}</a>. Puoi proporre reclamo al Garante
          per la protezione dei dati personali.
        </p>

        <h2 id="cambia-scelta">Cambia o revoca la scelta</h2>
        <p>
          La scelta vale per questo browser. Puoi cambiarla qui: se rifiuti o revochi,
          Google Analytics smette di raccogliere e il banner non ricompare da solo.
        </p>
        <ConsentPreferences />

        <h2>Nota su questa informativa</h2>
        <p>
          Il testo è scritto per essere leggibile, non è una consulenza legale. Prima della
          pubblicazione definitiva va verificato con il titolare e, se serve, con un
          consulente privacy. Le formule degli indicatori e le fonti dei dati sono nella
          pagina <Link href="/fonti">Fonti e metodo</Link>.
        </p>
      </div>

      <LinkCorrelati pagina="privacy" />
    </div>
  );
}

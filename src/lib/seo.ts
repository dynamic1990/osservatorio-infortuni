import type { Metadata } from "next";

export const SITO = "https://www.osservatorioinfortuni.it";

const IMMAGINE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Osservatorio Infortuni sul Lavoro: dati e indicatori statistici INAIL",
};

/**
 * Metadati di una pagina interna.
 *
 * Il layout definisce openGraph una volta sola, e Next non lo eredita campo
 * per campo: ogni pagina che non lo ridefinisce si presenta sui social con
 * url, titolo e descrizione della home. Verificato sull'HTML servito, non
 * solo sul codice.
 *
 * Una sola funzione per canonical, openGraph e twitter, cosi' i tre non
 * possono divergere. Il titolo va passato senza suffisso: lo aggiunge il
 * template del layout, e scriverlo due volte produceva
 * "... | Osservatorio Infortuni | Osservatorio Infortuni sul Lavoro".
 */
export function metaPagina({
  percorso,
  titolo,
  descrizione,
  tipo = "website",
  titoloAssoluto = false,
}: {
  percorso: string;
  titolo: string;
  descrizione: string;
  tipo?: "website" | "article";
  /** True quando il titolo è già completo e non deve prendere il suffisso del layout. */
  titoloAssoluto?: boolean;
}): Metadata {
  return {
    title: titoloAssoluto ? { absolute: titolo } : titolo,
    description: descrizione,
    alternates: { canonical: percorso },
    openGraph: {
      type: tipo,
      url: `${SITO}${percorso}`,
      siteName: "Osservatorio Infortuni sul Lavoro",
      title: titolo,
      description: descrizione,
      locale: "it_IT",
      images: [IMMAGINE],
    },
    twitter: {
      card: "summary_large_image",
      title: titolo,
      description: descrizione,
      images: ["/og-image.png"],
    },
  };
}

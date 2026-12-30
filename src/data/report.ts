export type AreaReport = "dati-tendenze" | "sicurezza-vigilanza" | "normativa-tutele";

export interface ReportItem {
  href: string;
  name: string;
  title: string;
  date: string;
  /** Data dell'ultimo aggiornamento editoriale, la stessa del JSON-LD e della sitemap. */
  isoDate: string;
  description: string;
  tags: string[];
  area: AreaReport;
}

// Un solo elenco per la pagina /report, per i link contestuali e per la
// sitemap. Prima ogni data era scritta due volte e alcune card restavano
// ferme alla prima pubblicazione mentre il report dichiarava una modifica
// successiva.
export const REPORT: ReportItem[] = [
  {
    href: "/report/informo-come-classifica-i-fattori",
    name: "Report classificazione dei fattori",
    title: "Come Infor.MO classifica i fattori di rischio",
    date: "17 dicembre 2026",
    isoDate: "2026-12-17",
    description:
      "Ruolo, modulazione, valutazione e standard citato nelle schede Infor.MO dei casi mortali e gravi (2010-2024): 7.360 e 5.768 fattori, e i limiti della scheda.",
    tags: ["Analisi delle cause", "Infor.MO", "Fattori di rischio", "Valutazione dei rischi"],
    area: "dati-tendenze",
  },
  {
    href: "/report/il-riconoscimento",
    name: "Report il riconoscimento",
    title: "Denunce di infortunio INAIL: quante vengono riconosciute",
    date: "23 dicembre 2026",
    isoDate: "2026-12-23",
    description:
      "600.840 denunce nel 2025: il 66,0% riconosciuto, il 14,7% respinto sui casi definiti e il 2,8% ancora in istruttoria. Cosa succede dopo una denuncia, regione per regione.",
    tags: ["Riconoscimenti", "Rigetto", "Franchigia", "Istruttoria", "Esiti"],
    area: "dati-tendenze",
  },
  {
    href: "/report/vigilanza-sul-lavoro",
    name: "Report vigilanza sul lavoro",
    title: "Vigilanza sul lavoro in Italia: ispezioni, lavoro nero e violazioni (2021-2025)",
    date: "17 ottobre 2026",
    isoDate: "2026-10-17",
    description:
      "112.768 ispezioni definite nel 2025 e il 74% delle aziende irregolari: controlli INL, lavoratori in nero, sospensioni, violazioni sicurezza e patente a crediti, con i dati ufficiali.",
    tags: ["Vigilanza", "Lavoro nero", "Ispezioni INL", "Patente a crediti"],
    area: "sicurezza-vigilanza",
  },
  {
    href: "/report/malattie-professionali-piu-denunciate",
    name: "Report malattie professionali",
    title: "Malattie professionali più denunciate in Italia (dati 2025-2026)",
    date: "23 dicembre 2026",
    isoDate: "2026-12-23",
    description:
      "98.276 denunce nel 2025, record da 26 anni: le patologie più comuni (rachide, spalla, tunnel carpale), i decessi, i tassi di riconoscimento e perché i numeri crescono, con i dati INAIL.",
    tags: ["Malattie professionali", "Dati INAIL", "Sovraccarico biomeccanico"],
    area: "dati-tendenze",
  },
  {
    href: "/report/lavori-piu-pericolosi-in-italia",
    name: "Report lavori più pericolosi",
    title: "Lavori più pericolosi in Italia: settori e cause delle morti sul lavoro",
    date: "19 ottobre 2026",
    isoDate: "2026-10-19",
    description:
      "Costruzioni e agricoltura in testa alle morti sul lavoro nei casi analizzati da Infor.MO (2010-2024): 3.766 casi, la caduta dall'alto come prima causa, i settori e i profili delle vittime, con dati INAIL.",
    tags: ["Morti sul lavoro", "Infor.MO", "Settori a rischio"],
    area: "sicurezza-vigilanza",
  },
  {
    href: "/report/infortunio-in-itinere",
    name: "Report infortunio in itinere",
    title: "Infortunio in itinere: cos'è, quando è riconosciuto, quanti casi in Italia",
    date: "10 dicembre 2026",
    isoDate: "2026-12-10",
    description:
      "106.581 denunce in itinere nel 2025, in crescita costante. La normativa (art. 12 D.Lgs. 38/2000), i requisiti di riconoscimento, la classifica per regione e i dati aggiornati a ottobre 2026.",
    tags: ["Infortunio in itinere", "Normativa", "Dati INAIL"],
    area: "normativa-tutele",
  },
  {
    href: "/report/relazione-annuale-inail-2025",
    name: "Report Relazione annuale INAIL",
    title: "Relazione annuale INAIL 2025: meno morti sul lavoro, boom di malattie professionali",
    date: "23 settembre 2026",
    isoDate: "2026-09-23",
    description:
      "1.198 morti sul lavoro (-3,3%), 600.000 denunce di infortunio e 98.312 malattie professionali, record degli ultimi 26 anni. I dati presentati alla Camera e il PDF ufficiale.",
    tags: ["Relazione annuale", "Morti sul lavoro", "Malattie professionali", "Scarica PDF"],
    area: "dati-tendenze",
  },
  {
    href: "/report/infortuni-1-semestre-2026",
    name: "Report infortuni 2026",
    title: "Infortuni sul lavoro 2026: più denunce e più casi mortali",
    date: "10 dicembre 2026",
    isoDate: "2026-12-10",
    description:
      "Quanti infortuni sono stati denunciati nei primi dieci mesi del 2026? 518.886 denunce (+4,33%) e 951 morti (+6,14%) su tutte le 20 regioni, con il terzo trimestre a +14,8% sulla mortalità.",
    tags: ["Infortuni", "Morti sul lavoro", "Dati INAIL"],
    area: "dati-tendenze",
  },
];

// La data "aggiornati al" si ricava dall'elenco, non si scrive a mano.
export const ULTIMO_REPORT = [...REPORT].sort((a, b) => (a.isoDate < b.isoDate ? 1 : -1))[0];
export const DATA_AGGIORNAMENTO = ULTIMO_REPORT.date;

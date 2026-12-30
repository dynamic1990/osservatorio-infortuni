// Rimandi contestuali tra le pagine di contenuto.
//
// Un blocco unico per ogni pagina: chi aggiunge un report o un caso deve
// pensare anche a chi lo deve raggiungere. I test di navigazione leggono le
// pagine costruite, non questo file, cosi' un link rimosso da un componente
// non resta verde per finta.

export interface LinkCorrelato {
  href: string;
  titolo: string;
  descrizione: string;
}

export interface BloccoLinkCorrelati {
  titolo: string;
  introduzione: string;
  link: LinkCorrelato[];
}

export const LINK_CORRELATI = {
  home: {
    titolo: "Dai dati alle storie",
    introduzione:
      "Due percorsi per passare dai numeri alle persone e alle verifiche: le schede dell'archivio Infor.MO e i report tematici.",
    link: [
      {
        href: "/raccontare-per-non-ripetere/seppellito-nello-scavo-trinicea",
        titolo: "Lavora in una trincea non armata: il terreno lo seppellisce",
        descrizione:
          "Scheda Infor.MO su un infortunio mortale in un cantiere agricolo: cosa è successo, i fattori determinanti, come si evita.",
      },
      {
        href: "/raccontare-per-non-ripetere/scarica-fenolo-autocisterna",
        titolo: "Scarica fenolo da un'autocisterna: il tubo si stacca e lo investe",
        descrizione:
          "Rischio chimico nel trasporto merci pericolose: la sequenza, i DPI e le misure mancanti.",
      },
      {
        href: "/report/infortuni-1-semestre-2026",
        titolo: "Infortuni sul lavoro 2026: più denunce e più casi mortali",
        descrizione: "Il quadro congiunturale gennaio-ottobre 2026, regione per regione.",
      },
      {
        href: "/report/il-riconoscimento",
        titolo: "Denunce di infortunio INAIL: quante vengono riconosciute",
        descrizione: "Cosa succede dopo la denuncia: esiti, rigetti, franchigia e istruttoria.",
      },
      {
        href: "/cronaca-infortuni",
        titolo: "Cronaca di infortuni",
        descrizione:
          "La rassegna stampa quotidiana degli eventi gravi e mortali, distinta dai dati ufficiali.",
      },
    ],
  },
  territori: {
    titolo: "Territori: report, temi e storie collegate",
    introduzione:
      "I dati regionali si leggono meglio accanto ai report che li contestualizzano e ai casi che mostrano cosa succede nei cantieri.",
    link: [
      {
        href: "/report/infortuni-1-semestre-2026",
        titolo: "Infortuni sul lavoro 2026: più denunce e più casi mortali",
        descrizione: "Il confronto a pari periodo con il dettaglio per tutte le regioni.",
      },
      {
        href: "/report/infortunio-in-itinere",
        titolo: "Infortunio in itinere: cos'è, quando è riconosciuto, quanti casi in Italia",
        descrizione: "La classifica regionale degli spostamenti casa-lavoro e la normativa.",
      },
      {
        href: "/raccontare-per-non-ripetere/seppellito-nello-scavo-trinicea",
        titolo: "Lavora in una trincea non armata: il terreno lo seppellisce",
        descrizione:
          "Un caso Infor.MO in un cantiere in area agricola, tra scavo, armature e materiale sul ciglio.",
      },
      {
        href: "/temi/andamento",
        titolo: "Come cambiano gli infortuni",
        descrizione: "Serie storica 2014-2025 e incidenza calcolata sugli occupati.",
      },
      {
        href: "/temi/comparti",
        titolo: "Quali lavori fanno male",
        descrizione: "Incidenza e giornate perse per sezione ATECO.",
      },
    ],
  },
  cronaca: {
    titolo: "Dalla cronaca ai dati",
    introduzione:
      "La rassegna stampa racconta i fatti; per leggerli con numeri e fonti ufficiali servono analisi e schede di prevenzione.",
    link: [
      {
        href: "/analisi-delle-cause",
        titolo: "Casi mortali e gravi: le cause",
        descrizione: "L'archivio Infor.MO con dinamiche, fattori causali e profili.",
      },
      {
        href: "/report/lavori-piu-pericolosi-in-italia",
        titolo: "Lavori più pericolosi in Italia: settori e cause delle morti sul lavoro",
        descrizione: "Il rapporto tra cronaca, settori e cause degli infortuni mortali.",
      },
      {
        href: "/report/infortuni-1-semestre-2026",
        titolo: "Infortuni sul lavoro 2026: più denunce e più casi mortali",
        descrizione: "I dati ufficiali INAIL a pari periodo per confrontarli con la rassegna stampa.",
      },
      {
        href: "/temi/andamento",
        titolo: "Come cambiano gli infortuni",
        descrizione: "Serie storica e congiuntura per leggere il quadro oltre il singolo fatto.",
      },
      {
        href: "/raccontare-per-non-ripetere/pannelli-al-soffitto-cisterne",
        titolo: "Sale su cisterne al posto del ponteggio: cade da cinque metri",
        descrizione:
          "Scheda sulla caduta dall'alto: ponteggio mancante, appoggio improvvisato, misure di prevenzione.",
      },
      {
        href: "/raccontare-per-non-ripetere/scarica-elettrica-linea-creduta-staccata",
        titolo: "Spela un cavo su una linea creduta staccata: scarica fatale",
        descrizione:
          "Rischio elettrico: sezionamento incompleto, verifica mancata, differenziale assente.",
      },
      {
        href: "/raccontare-per-non-ripetere/pulizia-macchinario-carro-mobile",
        titolo: "Pulisce il macchinario in funzione: il carro mobile lo schiaccia",
        descrizione:
          "Rischio meccanico e organizzazione del lavoro: segregazione inadeguata e vigilanza.",
      },
    ],
  },
  malattie: {
    titolo: "Malattie professionali: report, temi e storie",
    introduzione: "Per passare dalla pagina dati alle analisi, ai settori e alla prevenzione.",
    link: [
      {
        href: "/report/malattie-professionali-piu-denunciate",
        titolo: "Malattie professionali più denunciate in Italia (dati 2025-2026)",
        descrizione:
          "Le patologie più comuni, i decessi, i tassi di riconoscimento e i motivi della crescita.",
      },
      {
        href: "/report/relazione-annuale-inail-2025",
        titolo: "Relazione annuale INAIL 2025: meno morti sul lavoro, boom di malattie professionali",
        descrizione: "Il quadro annuale INAIL tra infortuni e tecnopatie.",
      },
      {
        href: "/temi/gravita",
        titolo: "Gravità e durata degli infortuni",
        descrizione: "Menomazione, durata dell'inabilità, stagionalità: quanto pesa un caso.",
      },
      {
        href: "/temi/comparti",
        titolo: "Quali lavori fanno male",
        descrizione:
          "I settori con più incidenza e giornate perse, dove si concentrano le esposizioni.",
      },
      {
        href: "/raccontare-per-non-ripetere/scarica-fenolo-autocisterna",
        titolo: "Scarica fenolo da un'autocisterna: il tubo si stacca e lo investe",
        descrizione: "Rischio chimico: DPI rimossi, raccordo inadatto e prevenzione mancante.",
      },
      {
        href: "/raccontare-per-non-ripetere",
        titolo: "Raccontare per non ripetere",
        descrizione: "Le schede Infor.MO da portare in aula o in reparto.",
      },
    ],
  },
  vigilanza: {
    titolo: "Vigilanza: dati, costi e prevenzione",
    introduzione:
      "Dai controlli alle conseguenze: report sul sistema ispettivo, strumenti per stimare i costi e storie di infortuni evitabili.",
    link: [
      {
        href: "/report/vigilanza-sul-lavoro",
        titolo: "Vigilanza sul lavoro in Italia: ispezioni, lavoro nero e violazioni (2021-2025)",
        descrizione: "Il quadro completo INL, INPS e INAIL con sospensioni e patente a crediti.",
      },
      {
        href: "/report/lavori-piu-pericolosi-in-italia",
        titolo: "Lavori più pericolosi in Italia: settori e cause delle morti sul lavoro",
        descrizione: "I settori dove le violazioni e i rischi si concentrano.",
      },
      {
        href: "/calcolatore-costo-infortunio",
        titolo: "Quanto costa un infortunio all'azienda?",
        descrizione: "Stima orientativa di assenza, fermo, sanzioni e danno di immagine.",
      },
      {
        href: "/bandi-e-finanziamenti",
        titolo: "Bandi e finanziamenti per la prevenzione",
        descrizione: "Risorse INAIL, fondi interprofessionali e regionali per investire in sicurezza.",
      },
      {
        href: "/temi/comparti",
        titolo: "Quali lavori fanno male",
        descrizione: "Incidenza e giornate perse per comparto ATECO.",
      },
      {
        href: "/raccontare-per-non-ripetere/scarica-elettrica-linea-creduta-staccata",
        titolo: "Spela un cavo su una linea creduta staccata: scarica fatale",
        descrizione: "Un caso in cui mancano sezionamento, verifica e differenziale.",
      },
    ],
  },
  calcolatore: {
    titolo: "Prevenzione, costi e storie",
    introduzione:
      "Per leggere la stima accanto ai dati sugli infortuni e alle misure che li evitano.",
    link: [
      {
        href: "/report/lavori-piu-pericolosi-in-italia",
        titolo: "Lavori più pericolosi in Italia: settori e cause delle morti sul lavoro",
        descrizione: "Dove si concentrano i casi mortali e i fattori causali.",
      },
      {
        href: "/report/vigilanza-sul-lavoro",
        titolo: "Vigilanza sul lavoro in Italia: ispezioni, lavoro nero e violazioni (2021-2025)",
        descrizione: "Sanzioni, sospensioni e recuperi: il lato pubblico del costo degli infortuni.",
      },
      {
        href: "/temi/gravita",
        titolo: "Gravità e durata degli infortuni",
        descrizione: "Menomazione e durata dell'assenza, i parametri che pesano sul costo.",
      },
      {
        href: "/temi/comparti",
        titolo: "Quali lavori fanno male",
        descrizione: "Incidenza per settore ATECO e dati usati per la precompilazione.",
      },
      {
        href: "/raccontare-per-non-ripetere/pannelli-al-soffitto-cisterne",
        titolo: "Sale su cisterne al posto del ponteggio: cade da cinque metri",
        descrizione: "Il costo di un appoggio improvvisato quando manca il ponteggio.",
      },
      {
        href: "/raccontare-per-non-ripetere/pulizia-macchinario-carro-mobile",
        titolo: "Pulisce il macchinario in funzione: il carro mobile lo schiaccia",
        descrizione: "Un caso di mancata segregazione e vigilanza, da portare in formazione.",
      },
      {
        href: "/bandi-e-finanziamenti",
        titolo: "Bandi e finanziamenti per la prevenzione",
        descrizione: "Come finanziare gli interventi che riducono il rischio.",
      },
    ],
  },
  analisi: {
    titolo: "Dagli archivi Infor.MO ai report",
    introduzione:
      "Approfondimenti sui casi mortali e gravi, sulle schede di prevenzione e sul metodo della classificazione.",
    link: [
      {
        href: "/report/informo-come-classifica-i-fattori",
        titolo: "Come Infor.MO classifica i fattori di rischio",
        descrizione: "Ruolo, modulazione, valutazione e limiti della scheda Infor.MO.",
      },
      {
        href: "/report/lavori-piu-pericolosi-in-italia",
        titolo: "Lavori più pericolosi in Italia: settori e cause delle morti sul lavoro",
        descrizione: "Settori, cause e profili dei casi mortali analizzati da Infor.MO.",
      },
      {
        href: "/raccontare-per-non-ripetere",
        titolo: "Raccontare per non ripetere",
        descrizione: "Le schede di prevenzione tratte dai casi reali, pronte per la formazione.",
      },
      {
        href: "/report",
        titolo: "Tutti i report",
        descrizione: "L'elenco completo dei report con fonti e metodo.",
      },
      {
        href: "/cronaca-infortuni",
        titolo: "Cronaca di infortuni",
        descrizione: "La rassegna stampa quotidiana, complementare ai dati ufficiali.",
      },
    ],
  },
  fonti: {
    titolo: "Chi fa cosa",
    introduzione: "Metodo, progetto e uso dei dati.",
    link: [
      {
        href: "/",
        titolo: "Quadro generale",
        descrizione: "I numeri principali del fenomeno, aggiornati con le fonti del registro.",
      },
      {
        href: "/progetto",
        titolo: "Il progetto",
        descrizione: "Come nasce l'Osservatorio, chi lo cura e con quale approccio.",
      },
      {
        href: "/privacy",
        titolo: "Privacy e cookie",
        descrizione: "Quali dati vengono raccolti e come cambiare la scelta di consenso.",
      },
    ],
  },
  progetto: {
    titolo: "Metodo e tutele",
    introduzione: "Le regole con cui vengono letti i dati e i diritti di chi visita il sito.",
    link: [
      {
        href: "/fonti",
        titolo: "Fonti e metodo",
        descrizione: "Elenco completo delle fonti, freschezza e formule degli indicatori.",
      },
      {
        href: "/privacy",
        titolo: "Privacy e cookie",
        descrizione: "Informativa breve su analisi del traffico, contatore download e consenso.",
      },
    ],
  },
  privacy: {
    titolo: "Continua",
    introduzione: "Come vengono costruiti i dati e chi cura il progetto.",
    link: [
      {
        href: "/progetto",
        titolo: "Il progetto",
        descrizione: "Chi cura l'Osservatorio e come vengono verificati i numeri.",
      },
      {
        href: "/fonti",
        titolo: "Fonti e metodo",
        descrizione: "Le fonti, le date di estrazione e le formule degli indicatori.",
      },
    ],
  },
} as const satisfies Record<string, BloccoLinkCorrelati>;

export type PaginaLinkCorrelati = keyof typeof LINK_CORRELATI;

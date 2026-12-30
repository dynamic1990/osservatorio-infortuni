export type StatoBando = "Aperto" | "In scadenza" | "Prossima apertura" | "Chiuso" | "Da verificare";

export interface BandoPrevenzione {
  id: string;
  ente: string;
  titolo: string;
  descrizione: string;
  dotazione?: string;
  contributo?: string;
  scadenzaLabel?: string;
  regione: string;
  stato: StatoBando;
  link: string;
  note?: string;
}

export const AGGIORNATO_IL = "2026-12-23";
export const AGGIORNATO_AL = "23 dicembre 2026";

export const BANDI_PREVENZIONE: BandoPrevenzione[] = [
  {
    id: "inail-isi-2026",
    ente: "INAIL",
    titolo: "Bando ISI 2026",
    descrizione:
      "Contributi a fondo perduto per progetti che riducono i rischi di infortuni e malattie professionali: rischi tecnopatici, modelli organizzativi, bonifica dell'amianto, micro e piccole imprese in settori specifici e agricoltura.",
    dotazione: "650 milioni di euro",
    contributo: "Fondo perduto sulle spese nette IVA, minimo 5.000 e massimo 130.000 euro: 65% per gli Assi 1.1, 2, 3 e 4, 80% per l'Asse 1.2, fino al 65% per l'Asse 5.1 e fino all'80% per l'Asse 5.2 (giovani agricoltori). Intervento aggiuntivo fino all'80% del valore, massimo 20.000 euro, entro il massimale di 130.000 euro.",
    scadenzaLabel: "Apertura e chiusura dello sportello non ancora pubblicate. Il calendario ufficiale ISI 2026 indica tutte le fasi come in aggiornamento, con il prossimo aggiornamento entro il 26 febbraio 2027.",
    regione: "Nazionale",
    stato: "Prossima apertura",
    link: "https://www.inail.it/portale/prevenzione-e-sicurezza/it/prevenzione-e-sicurezza/finanziamenti-per-la-sicurezza/incentivi-alle-imprese/bando-isi-2026.html",
    note: "Avviso pubblicato in Gazzetta Ufficiale n. 296 del 21 dicembre 2026. Le risorse sono divise così: 100 milioni per i rischi tecnopatici (Asse 1.1), 12 milioni per modelli organizzativi e responsabilità sociale (Asse 1.2), 198 milioni per i rischi infortunistici (Asse 2), 150 milioni per la bonifica dell'amianto (Asse 3), 100 milioni per micro e piccole imprese di settori specifici (Asse 4) e 90 milioni per l'agricoltura, di cui 70 milioni per la generalità delle imprese (Asse 5.1) e 20 milioni per i giovani agricoltori (Asse 5.2). Possono fare domanda le imprese anche individuali iscritte alla CCIAA e, solo per l'Asse 1.1 tipologia d) sul rischio di movimentazione manuale di persone, gli enti del Terzo settore iscritti al RUNTS. La domanda è solo telematica attraverso «Accedi ai servizi online». Il calendario prevede fasi NCD e Click Day con codice identificativo della domanda, senza date fissate e senza riaperture.",
  },
  {
    id: "inail-isi-2025-2026",
    ente: "INAIL",
    titolo: "Bando ISI 2025/2026",
    descrizione:
      "Contributi a fondo perduto per progetti che migliorano le condizioni di salute e sicurezza nei luoghi di lavoro: bonifica amianto, riduzione del rischio, robotica e macchinari innovativi, ambienti confinati, progetti per micro e piccole imprese di settori specifici.",
    dotazione: "600 milioni di euro",
    contributo: "Fino a 130.000 euro (65%, fino all'80% per alcune tipologie); intervento aggiuntivo fino a 20.000 euro",
    scadenzaLabel: "Fase documentale chiusa il 26 ottobre 2026 alle 18:00. Elenchi definitivi attesi il 26 gennaio 2027",
    regione: "Nazionale",
    stato: "Chiuso",
    link: "https://www.inail.it/portale/prevenzione-e-sicurezza/it/prevenzione-e-sicurezza/finanziamenti-per-la-sicurezza/incentivi-alle-imprese/bando-isi-2025.html",
    note: "L'edizione 2025/2026 è chiusa. Le imprese con domanda ammessa dovevano completare la documentazione entro il 26 ottobre 2026, ore 18:00, a pena di decadenza. L'edizione 2026 è stata pubblicata con l'Avviso pubblico in Gazzetta Ufficiale n. 296 del 21 dicembre 2026: il calendario ufficiale le indica ancora in aggiornamento.",
  },
  {
    id: "inail-formazione",
    ente: "INAIL",
    titolo: "Bando per la formazione in materia di salute e sicurezza",
    descrizione:
      "Iniziativa INAIL per finanziare progetti di formazione dei lavoratori, dei datori di lavoro e delle figure della prevenzione previste dal D.Lgs. 81/2008.",
    dotazione: "Da comunicare di edizione in edizione",
    regione: "Nazionale",
    stato: "Da verificare",
    link: "https://www.inail.it/portale/prevenzione-e-sicurezza/it/prevenzione-e-sicurezza/finanziamenti-per-la-sicurezza/incentivi-alle-imprese/bando-per-la-formazione.html",
    note: "Bando a cadenza periodica: verificare sul portale INAIL la disponibilità dell'edizione corrente.",
  },
  {
    id: "fondimpresa-avviso-4-2026",
    ente: "Fondimpresa",
    titolo: "Avviso 4/2026, Competenze avanzate e sicurezza obbligatoria",
    descrizione:
      "Finanziamento di piani formativi per le MPMI aderenti al Fondo, con priorità alla formazione obbligatoria in materia di sicurezza sul lavoro e alle competenze avanzate (inclusa l'area intelligenza artificiale).",
    dotazione: "30 milioni di euro",
    contributo: "Copertura dei piani formativi presentati dalle aziende aderenti (contributo 0,30%)",
    scadenzaLabel: "Presentazione dei piani formativi dal 1° al 22 dicembre 2026, previa adesione tramite ente qualificato",
    regione: "Nazionale",
    stato: "Aperto",
    link: "https://www.fondimpresa.it/",
    note: "Avviso pubblicato il 30 giugno 2026. La qualificazione dei cataloghi si è chiusa il 30 settembre 2026; i piani formativi si presentano dal 1° al 22 dicembre 2026. L'azienda deve aderire tramite un ente qualificato prima di poter presentare il piano.",
  },
  {
    id: "lazio-fse-sicurezza",
    ente: "Regione Lazio",
    titolo: "Avviso sicurezza sul lavoro (PR FSE+ 2021-2027)",
    descrizione:
      "Contributi alle imprese per la realizzazione di interventi di consulenza, formazione e informazione sulla salute e sicurezza nei luoghi di lavoro, con priorità per i sistemi organizzativi avanzati di prevenzione.",
    dotazione: "5 milioni di euro",
    contributo: "Contributo a fondo perduto sui costi ammissibili, in regime de minimis o in esenzione",
    regione: "Lazio",
    stato: "Da verificare",
    link: "https://www.regione.lazio.it/sicurezzalavoro",
    note: "La programmazione FSE+ Lazio colloca la pubblicazione dell'avviso sulla formazione continua a maggio 2027. Le pagine regionali consultate non riportano una finestra aperta al 27 ottobre 2026: verificare sul calendario degli avvisi del PR FSE+ Lazio 2021-2027 prima di contare su questa misura.",
  },
  {
    id: "campania-piu-sicurezza",
    ente: "Regione Campania",
    titolo: "Misura Più Sicurezza",
    descrizione:
      "Misura del Piano di Azione Campania al Lavoro a sostegno delle aziende che investono in prevenzione e sicurezza nei luoghi di lavoro.",
    dotazione: "2 milioni di euro",
    regione: "Campania",
    stato: "Da verificare",
    link: "https://www.regione.campania.it/cittadini/it/tematiche/regione-informa-lavoro/sicurezza-sul-lavoro-prevenzione-rischi-e-formazione",
    note: "La misura è stata annunciata dalla Regione (2 milioni di euro), ma lo stato attuale della finestra di domanda non è confermabile dalle pagine ufficiali consultate: verificare sul BURC e sul portale della Regione se il bando è aperto.",
  },
  {
    id: "cosenza-impresa-sicura",
    ente: "Confcommercio Cosenza",
    titolo: "Bando Impresa Sicura 2026",
    descrizione:
      "Contributi per interventi di formazione e consulenza finalizzati a migliorare la sicurezza e la prevenzione nei luoghi di lavoro delle imprese associate.",
    regione: "Calabria (Cosenza)",
    stato: "Da verificare",
    link: "https://confcommerciocosenza.it/bando-impresa-sicura-2026-contributi-per-la-sicurezza-nei-luoghi-di-lavoro/",
  },

  {
    id: "calabria-impresa-sicura",
    ente: "Regione Calabria",
    titolo: "Avviso Impresa Sicura (PR Calabria FESR-FSE+ 2021-2027)",
    descrizione:
      "Intervento a sostegno delle imprese che rafforzano la prevenzione e la sicurezza nei luoghi di lavoro, finanziato dal Programma Regionale Calabria FESR-FSE+ 2021-2027.",
    regione: "Calabria",
    stato: "Da verificare",
    link: "https://confcommerciocosenza.it/bando-impresa-sicura-2026-contributi-per-la-sicurezza-nei-luoghi-di-lavoro/",
    note: "L'avviso risulta in fase di pre-informazione (gennaio 2026): verificare l'apertura della procedura sul portale della Regione Calabria e sul BURC.",
  },
  {
    id: "emilia-romagna-formazione",
    ente: "Regione Emilia-Romagna",
    titolo: "Terzo avviso formazione aggiuntiva salute e sicurezza",
    descrizione:
      "Procedura a evidenza pubblica per selezionare e finanziare interventi formativi aggiuntivi in materia di salute e sicurezza nei luoghi di lavoro, in attuazione dell'Accordo quadro INAIL-Conferenza delle Regioni.",
    regione: "Emilia-Romagna",
    stato: "Da verificare",
    link: "https://formazionelavoro.regione.emilia-romagna.it/leggi-atti-bandi/bandi-regionali/bandi-per-annualita/2026/terzo-avviso-a-presentare-interventi-di-formazione-aggiuntiva-in-materia-di-salute-e-sicurezza-nei-luoghi-di-lavoro",
    note: "Avviso pubblicato a febbraio 2026: verificare scadenze e modalità di presentazione delle domande sul portale della Regione.",
  },
  {
    id: "lombardia-voucher-sicurezza",
    ente: "Regione Lombardia",
    titolo: "Voucher aziendali formazione aggiuntiva sicurezza",
    descrizione:
      "Voucher per interventi di formazione aggiuntiva in materia di sicurezza nei luoghi di lavoro, rivolti a dipendenti e datori di lavoro delle aziende con codici ATECO C23-C33, E, F41-F43.",
    regione: "Lombardia",
    stato: "Da verificare",
    link: "https://www.bandi.regione.lombardia.it/servizi/servizio/bandi/dettaglio/istruzione-formazione-lavoro/lavoro-occupazione/avviso-pubblico-l-assegnazione-voucher-aziendali-interventi-formazione-aggiuntiva-materia-sicurezza-salute-luoghi-lavoro-RLW12024041803",
    note: "Il contributo è erogato a rimborso dopo il completamento del corso e il rilascio delle attestazioni. Verificare la disponibilità dell'edizione corrente sul portale bandi della Regione.",
  },
  {
    id: "abruzzo-formazione-fse",
    ente: "Regione Abruzzo",
    titolo: "Contributi formazione su sicurezza e salute sul lavoro (FSE+ 2021-2027)",
    descrizione:
      "Contributi a fondo perduto per la formazione su salute e sicurezza sul lavoro, cofinanziati dal Fondo Sociale Europeo Plus 2021-2027, per rafforzare la consapevolezza dei rischi negli ambienti professionali.",
    regione: "Abruzzo",
    stato: "Da verificare",
    link: "https://edunews24.it/bandi/abruzzo-formazione-sicurezza-salute-lavoro",
    note: "Bando FSE+ con finestra recente (settembre 2026): verificare apertura e scadenze sul portale della Regione Abruzzo.",
  },
  {
    id: "camcom-tno-voucher-sicurezza",
    ente: "Camera di Commercio Toscana Nord-Ovest",
    titolo: "Bando voucher per interventi di sicurezza 2026",
    descrizione:
      "Voucher a fondo perduto per progetti di acquisto di beni e servizi che migliorano la sicurezza dei luoghi di lavoro, inclusi attrezzature e impianti di nuova fabbricazione, oltre alla vulnerabilità fisica e informatica delle imprese.",
    contributo: "Voucher a fondo perduto su spese ammissibili (spese dal 1° gennaio 2026, fino a 120 giorni dalla concessione)",
    regione: "Toscana (TNO: Pisa, Lucca, Massa-Carrara, Prato, Pistoia, Livorno)",
    stato: "Da verificare",
    link: "https://tno.camcom.it/bandi/2026/bando-la-concessione-di-voucher-finalizzati-alla-realizzazione-di-interventi-la",
    note: "Bando camerale pubblicato a febbraio 2026: verificare lo stato della procedura e il rimanente disponibile sul sito della Camera di Commercio.",
  },
  {
    id: "fondo-nuove-competenze",
    ente: "Ministero del Lavoro / ANPAL",
    titolo: "Fondo Nuove Competenze (FNC)",
    descrizione:
      "Il fondo statale per la formazione continua finanzia piani formativi aziendali, settoriali e territoriali, incluse la formazione in materia di salute e sicurezza e i bonus per la formazione dei neoassunti, collegati ad accordi collettivi di rimodulazione dell'orario.",
    regione: "Nazionale",
    stato: "Da verificare",
    link: "https://www.lavoro.gov.it/temi-e-priorita/orientamento-e-formazione/focus/fondi-alle-imprese-la-formazione-continua/pagine-0",
    note: "Gli avvisi FNC vengono pubblicati dall'ANPAL per edizioni successive: verificare sul portale del Ministero l'avviso aperto e le sue scadenze.",
  },
];

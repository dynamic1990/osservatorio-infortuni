// Tutte le stringhe di interfaccia di Strumenti e Raccontare per non ripetere.
// I testi definitivi arrivano dal CCO: si cambiano qui, non nei componenti.
// La cadenza della serie è un impegno editoriale, non un dato.

export const CADENZA_SCHEDE = "settimana";

export const TESTI_STRUMENTI = {
  home: {
    titolo: "Cosa puoi fare con i dati dell'Osservatorio",
    intro:
      "Dai numeri al lavoro di ogni giorno: leggere, calcolare, cercare un bando, formare.",
    cards: [
      {
        id: "raccontare",
        titolo: "Raccontare per non ripetere",
        descrizione: `Un caso Infor.MO a ${CADENZA_SCHEDE}: dinamica, come si evita, cinque controlli.`,
        href: "/raccontare-per-non-ripetere",
        icona: "schede",
        evidenza: true,
      },
      {
        id: "report",
        titolo: "Report",
        descrizione:
          "Una domanda per volta, ogni numero con la fonte accanto.",
        href: "/report",
        icona: "report",
        evidenza: false,
      },
      {
        id: "costo",
        titolo: "Costo dell'infortunio",
        descrizione:
          "Quanto costa un infortunio all'azienda: assenza, fermo, sanzioni, tre scenari.",
        href: "/calcolatore-costo-infortunio",
        icona: "costo",
        evidenza: false,
      },
      {
        id: "bandi",
        titolo: "Bandi e finanziamenti",
        descrizione:
          "Bandi INAIL, fondi e Regioni per la prevenzione: scadenze e importi verificati.",
        href: "/bandi-e-finanziamenti",
        icona: "bandi",
        evidenza: false,
      },
    ],
  },
  schede: {
    nomeSezione: "Raccontare per non ripetere",
    rischi: {
      "caduta-dall-alto": "Caduta dall'alto",
      "rischio-elettrico": "Elettrico",
      schiacciamento: "Schiacciamento",
      "spazi-confinati": "Spazi confinati",
      altro: "Altro",
    },
    hub: {
      occhiello: "Infor.MO · Formazione e prevenzione",
      titolo: "Raccontare per non ripetere",
      intro: `Ogni ${CADENZA_SCHEDE} una scheda di una pagina prende un caso dell'archivio Infor.MO dell'INAIL e lo racconta senza nomi, senza luoghi e senza colpe. Serve a formatori, RSPP e preposti che vogliono portare in aula o in reparto un esempio vero. Dentro trovi la dinamica, i fattori che INAIL indica come determinanti, come si evita, cinque controlli da fare prima e una domanda per la discussione.`,
      ctaDettaglio: "Apri la scheda",
      filtroEtichetta: "Filtra per rischio",
      filtroTutte: "Tutte",
    },
    dettaglio: {
      ritorno: "Torna a Raccontare per non ripetere",
      pdf: "Scarica la scheda in PDF",
      statoBadge: "Prototipo non pubblicato",
      statoNota: "Testo in revisione prima della pubblicazione.",
    },
    scheda01: {
      numero: "01",
      cardTitolo:
        "Pannelli al soffitto con le cisterne come appoggio: caduta da cinque metri",
      cardRiga:
        "Infortunio mortale, dicembre 2024 · Costruzioni · Caduta dall'alto",
      apertura:
        "Cinque metri fino al soffitto di un deposito, cisterne impilate al posto del ponteggio.",
      copertinaAlt:
        "Sagoma con casco sale su cisterne impilate verso il soffitto; il ponteggio mancante è una traccia tratteggiata rossa.",
    },
  },
} as const;

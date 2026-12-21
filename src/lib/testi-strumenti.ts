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
        descrizione:
          "I casi dell'archivio INAIL Infor.MO diventano schede brevi: cosa è successo, perché, come si evita che si ripetano.",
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
      "caduta-dall-alto": "Rischio caduta dall'alto",
      "rischio-elettrico": "Rischio Elettrico",
      schiacciamento: "Rischio schiacciamento",
      seppellimento: "Rischio seppellimento",
      "rischio-chimico": "Rischio chimico",
      "spazi-confinati": "Spazi confinati",
      altro: "Altro",
    },
    hub: {
      occhiello: "Infor.MO · Formazione e prevenzione",
      titolo: "Raccontare per non ripetere",
      intro:
        "I casi dell'archivio INAIL Infor.MO diventano schede brevi che raccontano gli infortuni per evitare che si ripetano. Ogni scheda ricostruisce cosa è successo senza nomi, senza luoghi e senza colpe. Trovi i fattori che INAIL indica come determinanti, le misure per evitare l'infortunio, i controlli da fare prima e una domanda per la formazione. Serve a formatori, RSPP e preposti che vogliono portare in aula o in reparto un esempio vero.",
      metaDescrizione:
        "Schede brevi dai casi dell'archivio INAIL Infor.MO: cosa è successo, perché, come si evita, i controlli da fare prima. Per formatori, RSPP e preposti.",
      ctaDettaglio: "Apri la scheda",
      filtroEtichetta: "Filtra per rischio",
      filtroTutte: "Tutti i rischi",
      downloadServiti: "Download serviti",
      ordinaPer: "Ordina per",
      ordinaPiuScaricate: "Più scaricate",
      ordinaMenoScaricate: "Meno scaricate",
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
        "Sale su cisterne al posto del ponteggio: cade da cinque metri",
      cardRiga:
        "Infortunio mortale, dicembre 2024 · Costruzioni · Rischio caduta dall'alto",
      apertura:
        "Cinque metri fino al soffitto di un deposito, cisterne impilate al posto del ponteggio.",
      copertinaAlt:
        "Operaio con casco giallo su due cisterne IBC impilate posa un pannello bianco nel controsoffitto di un deposito.",
      schemaAlt:
        "Schema numerato in quattro passaggi. 1) Il lavoratore sale su due cisterne impilate per raggiungere il soffitto, a circa 5 metri. 2) Sta posando un pannello di copertura del soffitto in un locale deposito. 3) Perde l'equilibrio e cade a terra. 4) Mancava un ponteggio o un trabattello idoneo per lavorare in quota in condizioni di sicurezza; il ponteggio è disegnato tratteggiato in rosso.",
      schemaDidascalia:
        "La dinamica in quattro passaggi: due cisterne come appoggio a circa cinque metri, il pannello posato, la caduta, il ponteggio che mancava.",
      schemaZoom: "Apri lo schema a dimensione intera",
    },
    scheda02: {
      numero: "02",
      cardTitolo:
        "Spela un cavo su una linea creduta staccata: scarica fatale",
      cardRiga:
        "Infortunio mortale · Luglio 2024 · Giardino privato · Rischio Elettrico",
      apertura:
        "Ripristina l'impianto di irrigazione credendo la linea staccata: la scarica è fatale.",
      copertinaAlt:
        "Operaio di spalle con casco giallo e tuta teal in un giardino privato accanto a una casa, tra siepi e prato.",
      schemaAlt:
        "Schema in quattro passaggi: scavi danneggiano due linee, una a 220 Vac e una a bassissima tensione; l'operaio collega a 26 V le elettrovalvole e ritiene staccati i cavi restanti; spelando un cavo riceve la scarica; un sezionatore tratteggiato in rosso indica le misure mancanti: sezionamento incompleto, verifica mancata, differenziale assente.",
      schemaDidascalia:
        "La dinamica in quattro passaggi: due linee danneggiate, i cavi creduti fuori tensione, la scarica mentre spela, la messa in sicurezza che mancava.",
      schemaZoom: "Apri lo schema a dimensione intera",
    },
    scheda03: {
      numero: "03",
      cardTitolo:
        "Pulisce il macchinario in funzione: il carro mobile lo schiaccia",
      cardRiga:
        "Infortunio mortale · Maggio 2024 · Lavorazione del legno · Rischio schiacciamento",
      apertura:
        "A fine turno pulisce il macchinario in funzione: il carro lo schiaccia alla colonna.",
      copertinaAlt:
        "Operaio di spalle con casco giallo e tuta teal in un'officina che lavora il legno, vicino a un macchinario automatico.",
      schemaAlt:
        "Schema in quattro passaggi: a fine turno l'addetto si appresta a pulire con la pistola ad aria compressa un macchinario automatico; mentre la macchina lavora in modalità automatica entra nella zona segregata da un varco ricavato nella recinzione; il carro mobile su binari lo schiaccia contro la colonna portante; un tratteggio rosso indica segregazione inadeguata e installazione/vigilanza, i due fattori determinanti di pari peso.",
      schemaDidascalia:
        "Quattro passaggi: la pulizia di fine turno con pistola ad aria compressa, l'ingresso dal varco mentre la macchina lavora in modalità automatica, il carro mobile su binari che lo schiaccia contro la colonna portante, i due fattori determinanti: segregazione inadeguata e installazione/vigilanza.",
      schemaZoom: "Apri lo schema a dimensione intera",
    },
    scheda04: {
      numero: "04",
      cardTitolo:
        "Lavora in una trincea non armata: il terreno lo seppellisce",
      cardRiga:
        "Infortunio mortale · Febbraio 2024 · Cantiere in area agricola · Rischio seppellimento",
      apertura:
        "A 3,30 metri di profondità, senza armature: il terreno cede e lo seppellisce.",
      copertinaAlt:
        "Operaio agricolo di spalle con casco giallo e tuta teal davanti a un fabbricato rurale in costruzione, con tubi impilati e campi coltivati sullo sfondo.",
      schemaAlt:
        "Schema in quattro passaggi: l'operaio sul fondo di uno scavo a trincea profondo 3,30 metri imbraca un tubo; vicino al ciglio è accatastato il materiale di scavo e la conduttura dell'acqua esplode; le pareti non armate crollano e l'operaio resta seppellito; un tratteggio rosso lungo le pareti indica l'assenza di armature, con i tre fattori determinanti INAIL: trincea non armata, materiale vicino al ciglio, esplosione della conduttura.",
      schemaDidascalia:
        "Quattro passaggi: l'operaio in trincea a 3,30 metri che imbraca un tubo, il materiale sul ciglio e l'esplosione della conduttura, il crollo delle pareti non armate, i tre fattori determinanti.",
      schemaZoom: "Apri lo schema a dimensione intera",
    },
    scheda05: {
      numero: "05",
      cardTitolo:
        "Scarica fenolo da un'autocisterna: il tubo si stacca e lo investe",
      cardRiga:
        "Infortunio mortale · Aprile 2024 · Trasporto merci pericolose · Rischio chimico",
      apertura:
        "Una prolunga inadatta, un martello sul raccordo e i DPI tolti: circa 25 tonnellate di fenolo liquido lo investono.",
      copertinaAlt:
        "Autista di autocisterna di spalle con casco giallo e tuta teal accanto a un'autocisterna bianca in un piazzale industriale, con serbatoi sullo sfondo.",
      schemaAlt:
        "Schema in quattro passaggi: l'autocisterna arriva con circa 25 tonnellate di fenolo liquido e il conducente fa il campionamento con i DPI; durante lo scarico il tubo tocca il telaio e viene aggiunta una prolunga in ottone; la pompa parte, il fenolo gocciola dal raccordo e il conducente, senza maschera né tuta, colpisce il raccordo con un martello; il tubo si stacca e il fenolo lo investe. Un tratteggio rosso evidenzia il raccordo, la pompa e i DPI rimossi; quattro fattori determinanti e un modulatore peggiorativo.",
      schemaDidascalia:
        "Quattro passaggi: il campionamento con i DPI, il tubo troppo corto e la prolunga, il gocciolamento con l'intervento a martello senza DPI, il distacco del tubo e le ustioni chimiche.",
      schemaZoom: "Apri lo schema a dimensione intera",
    },
  },
} as const;

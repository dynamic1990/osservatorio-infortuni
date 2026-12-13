// Palette categoriale - design system v3.0 (dicembre 2026), modello Databricks.
// Inchiostro navy-verdastro, un solo rosso per l'azione, superfici carta e
// pietra, mono per le cifre. I colori delle serie restano centralizzati:
// niente colori a mano nei componenti (RULES.md Regola 4/5). Gli attributi
// SVG (fill, stroke) non leggono le variabili CSS, quindi qui servono valori
// esadecimali reali.

// Rosso d'azione. E' anche il colore della serie primaria: in un osservatorio
// il rosso e' il rischio, non una preferenza estetica.
// Il valore coincide con --color-accent: #d61600 regge 5,28:1 su bianco e
// 4,94:1 sul fondo carta, quindi passa AA anche sulle etichette piccole.
// La tinta precedente (#eb1600) stava a 4,23:1 su carta e falliva.
export const ACCENT = "#d61600";

export const INK = "#1b3139";

export const PRIMARY = "#1b3139";

export const LINK = "#016bc1";

// Griglia dei grafici: hairline quasi invisibile.
export const GRID = "#dce0e2";

// Testo di assi e tick.
export const AXIS = "#5a6f77";

// Superficie "vuota" della mappa (regioni senza dato).
export const MAP_EMPTY = "#eeede9";

// Serie categoriale. Il primo colore e' il rosso d'azione; il secondo il
// teal profondo del sistema, poi il verde di stato e i toni desaturati.
// Nessun colore saturo fuori dal primo: le serie di confronto devono restare
// distinguibili senza rubare l'occhio alla primaria.
export const PALETTE = [
  ACCENT, // rosso d'azione: serie primaria
  "#1b5162", // navy-teal: confronto
  "#00875c", // verde di stato
  "#bd2b26", // rosso eyebrow, piu' scuro: terza serie
  "#5b4b8a", // viola desaturato
  "#5a6f77", // ink muted: serie neutra
  "#8a5c14", // ambra scura
  "#2f6f9e", // blu di servizio
  "#7d6a5d", // terra
];
// Coppie dedicate lavoro/itinere: il canale principale usa il rosso d'azione,
// il secondario il navy-teal. Filtro e serie condividono la stessa mappa
// colore -> canale (RULES.md Regola 4).
export const MODAL_COLORS = {
  lavoro: ACCENT,
  itinere: "#1b5162",
};

// Scala di rischio unica per mappe e box di incidenza: dal bianco caldo
// (basso) al rosso scuro (alto), passando per i toni corallo del sistema.
export const RISK_SCALE = ["#f9f7f4", "#f7d5cf", "#f4b3a8", "#ec8574", "#e2452c", "#a8210f"];

// Alias retrocompatibile.
export const MAP_SCALE = RISK_SCALE;

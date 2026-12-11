// Palette categoriale - design system v2.0 (dicembre 2026), allineato ai mockup.
// Inchiostro quasi nero, accento vermiglio caldo, secondari desaturati.
// I colori delle serie restano centralizzati: niente colori a mano nei
// componenti (RULES.md Regola 4/5). Gli attributi SVG (fill, stroke) non
// leggono le variabili CSS, quindi qui servono valori esadecimali reali.

export const ACCENT = "#c8402a";

export const INK = "#101828";

export const PRIMARY = "#101828";

export const LINK = "#b8402a";

// Griglia dei grafici: hairline appena visibile, non grigio medio.
export const GRID = "#eceff4";

// Testo di assi e tick.
export const AXIS = "#667085";

// Superficie "vuota" della mappa (regioni senza dato).
export const MAP_EMPTY = "#e9eef6";

export const PALETTE = [
  ACCENT, // vermiglio: serie primaria
  "#2f6f9e", // blu inchiostro: confronto
  "#0f7a53", // verde success
  "#c98a3c", // ambra
  "#8a5a4a", // terracotta desaturato
  "#667085", // grigio freddo (serie secondaria)
  "#0e7c8a", // teal
  "#7a4d8f", // viola tenue
  "#a15c3a", // ruggine
];

// Coppie dedicate lavoro/itinere: il canale principale usa il vermiglio,
// il secondario il blu inchiostro. Filtro e serie condividono la stessa
// mappa colore -> canale (RULES.md Regola 4).
export const MODAL_COLORS = {
  lavoro: ACCENT,
  itinere: "#2f6f9e",
};

// Scala di rischio unica per mappe e box di incidenza: dal giallo caldo
// (basso) al vermiglio scuro (alto), come nel mockup della mappa.
export const RISK_SCALE = ["#fdeee9", "#f9cbbd", "#f0a58d", "#e07a5c", "#c84a2e", "#a02f1c"];

// Alias retrocompatibile.
export const MAP_SCALE = RISK_SCALE;

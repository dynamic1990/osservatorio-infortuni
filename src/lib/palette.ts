// Palette categoriale per la dashboard - design system v1.0 (novembre 2026)
// Derivata dalla tavola: navy portante, blu secondario, accento rosso identitario.
// I colori delle serie restano centralizzati: niente colori a mano nei componenti (RULES.md Regola 4/5).

export const ACCENT = "#f36458";

export const INK = "#011b32";

export const PRIMARY = "#032f50";

export const LINK = "#317eb2";

export const PALETTE = [
  PRIMARY, // navy portante
  ACCENT, // rosso identitario
  "#159c74", // verde success
  "#eca13b", // ambra warning
  "#4687b1", // blu secondario
  "#7b8fa3", // grigio freddo (serie secondaria)
  "#0e7c8a", // teal
  "#7a4d8f", // viola tenue
  "#a85c3a", // terracotta
];

// Coppie dedicate lavoro/itinere: il canale principale (in occasione di lavoro) usa l'accento
// rosso identitario; il canale secondario (in itinere) usa il navy portante.
// Il filtro e le serie condividono la stessa mappa colore -> canale (RULES.md Regola 4).
export const MODAL_COLORS = {
  lavoro: ACCENT,
  itinere: PRIMARY,
};

// Scala di rischio unica per mappe e box di incidenza: dal chiaro (basso) allo scuro (alto).
// E l'unica scala di rischio dell'app (RULES.md: niente scale duplicate).
export const RISK_SCALE = ["#fdeceb", "#fbd0cb", "#f3a89f", "#e07b6e", "#c9503f", "#a32d1e"];

// Alias retrocompatibile: MAP_SCALE e RISK_COLOR_SCALE puntano alla stessa scala unica.
export const MAP_SCALE = RISK_SCALE;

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

// Superficie "vuota" della mappa (regioni senza dato). Quasi carta, cosi'
// il tratteggio si vede e il colore non compete col gradino piu' basso.
export const MAP_EMPTY = "#fbfaf8";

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

// Scala di rischio unica per mappe e box di incidenza: dal rosa caldo (basso)
// al rosso scuro (alto), passando per i coralli del sistema.
//
// Il primo gradino era #f9f7f4, cioe' quasi il bianco: rispetto a "nessun
// dato" (#eeede9) stava a 1,10:1 e rispetto al fondo della pagina a 1,07:1.
// Una regione a incidenza minima e una senza dato erano lo stesso colore, e
// la legenda prometteva un gradino che sulla mappa non si vedeva. Ora il
// primo gradino e' un rosa dichiarato (1,46:1 sul bianco, 1,40:1 sul nuovo
// fondo di "nessun dato"), e ogni salto tra due gradini supera 1,25:1.
// "Nessun dato" non e' piu' affidato al solo colore: e' un tratteggio
// disegnato dall'SVG, perche' un valore assente non deve somigliare a un
// valore basso nemmeno a chi non distingue bene i rossi.
export const RISK_SCALE = ["#f0cfc4", "#e7b3a1", "#dc9078", "#cd6a4c", "#b84a2c", "#a8210f"];

// Fondo e tratto delle regioni senza dato. Il tratteggio (pattern SVG) e'
// la differenza principale: il colore e' quasi carta, il tratto no.
export const MAP_EMPTY_PATTERN_STROKE = "#b9b2ac";

// Alias retrocompatibile.
export const MAP_SCALE = RISK_SCALE;

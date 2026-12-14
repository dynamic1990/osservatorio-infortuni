import { IconClipboardList, IconHeartbeat, IconGauge, IconUserPlus, IconChartLine, IconChartBar, IconDatabase, IconNews, IconHeartX, IconMapPin, IconUsers, IconWorld, IconScale, IconCrane, IconBandage, IconCalendarStats, IconRoute, IconHourglassHigh } from "@tabler/icons-react";

// Unica famiglia di icone: Tabler (tratto 1.6), geometria costante.
// Scelta del 14 settembre, applicata qui: Lucide resta disponibile come
// dipendenza transitiva ma non si usa piu' nei componenti.
// Le icone accompagnano il testo, non lo decorano: stessa dimensione,
// stesso spessore, colore del testo o dell'elemento che affiancano.

const STROKE = 1.6;

export const IconDenunce = ({ size = 22 }: { size?: number }) => (
  <IconClipboardList size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconMortali = ({ size = 22 }: { size?: number }) => (
  <IconHeartbeat size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconIncidenza = ({ size = 22 }: { size?: number }) => (
  <IconGauge size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconAnzianita = ({ size = 22 }: { size?: number }) => (
  <IconUserPlus size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconItinere = ({ size = 22 }: { size?: number }) => (
  <IconRoute size={size} strokeWidth={STROKE} aria-hidden />
);

// Giornate perse: una clessidra, non un calendario. Il calendario dice
// "quando", la clessidra dice "quanto tempo se ne va", che e' la grandezza
// della quarta colonna della fascia KPI.
export const IconGiornatePerse = ({ size = 22 }: { size?: number }) => (
  <IconHourglassHigh size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconAnalisi = ({ size = 22 }: { size?: number }) => (
  <IconChartLine size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconReport = ({ size = 22 }: { size?: number }) => (
  <IconChartBar size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconDati = ({ size = 22 }: { size?: number }) => (
  <IconDatabase size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconCronaca = ({ size = 22 }: { size?: number }) => (
  <IconNews size={size} strokeWidth={STROKE} aria-hidden />
);

// Icone dei temi (mockup "Esplora per tematiche"): otto voci, una per
// ciascuna domanda a cui l'osservatorio risponde.
export const IconTemaAndamento = ({ size = 18 }: { size?: number }) => (
  <IconChartLine size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaMortali = ({ size = 18 }: { size?: number }) => (
  <IconHeartX size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaSettori = ({ size = 18 }: { size?: number }) => (
  <IconCrane size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaTerritori = ({ size = 18 }: { size?: number }) => (
  <IconMapPin size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaLavoratori = ({ size = 18 }: { size?: number }) => (
  <IconUsers size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaQuando = ({ size = 18 }: { size?: number }) => (
  <IconCalendarStats size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaGravita = ({ size = 18 }: { size?: number }) => (
  <IconBandage size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaEuropa = ({ size = 18 }: { size?: number }) => (
  <IconWorld size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaMetodo = ({ size = 18 }: { size?: number }) => (
  <IconScale size={size} strokeWidth={STROKE} aria-hidden />
);

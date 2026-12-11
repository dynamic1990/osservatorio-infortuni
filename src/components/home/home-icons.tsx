import {
  ClipboardList,
  HeartPulse,
  Gauge,
  UserRoundPlus,
  ChartSpline,
  FileBarChart,
  Database,
  Newspaper,
  Cross,
  Building2,
  MapPin,
  Users,
  Clock,
  HeartCrack,
  Globe2,
  Scale,
} from "lucide-react";

// Unica famiglia di icone: Lucide, tratto 1.75, geometria costante.
// Le icone accompagnano il testo, non lo decorano: stessa dimensione,
// stesso spessore, colore del testo o dell'elemento che affiancano.

const STROKE = 1.75;

export const IconDenunce = ({ size = 22 }: { size?: number }) => (
  <ClipboardList size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconMortali = ({ size = 22 }: { size?: number }) => (
  <HeartPulse size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconIncidenza = ({ size = 22 }: { size?: number }) => (
  <Gauge size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconAnzianita = ({ size = 22 }: { size?: number }) => (
  <UserRoundPlus size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconAnalisi = ({ size = 22 }: { size?: number }) => (
  <ChartSpline size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconReport = ({ size = 22 }: { size?: number }) => (
  <FileBarChart size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconDati = ({ size = 22 }: { size?: number }) => (
  <Database size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconCronaca = ({ size = 22 }: { size?: number }) => (
  <Newspaper size={size} strokeWidth={STROKE} aria-hidden />
);

// Icone dei temi (mockup "Esplora per tematiche"): otto voci, una per
// ciascuna domanda a cui l'osservatorio risponde.
export const IconTemaAndamento = ({ size = 18 }: { size?: number }) => (
  <ChartSpline size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaMortali = ({ size = 18 }: { size?: number }) => (
  <Cross size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaSettori = ({ size = 18 }: { size?: number }) => (
  <Building2 size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaTerritori = ({ size = 18 }: { size?: number }) => (
  <MapPin size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaLavoratori = ({ size = 18 }: { size?: number }) => (
  <Users size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaQuando = ({ size = 18 }: { size?: number }) => (
  <Clock size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaGravita = ({ size = 18 }: { size?: number }) => (
  <HeartCrack size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaEuropa = ({ size = 18 }: { size?: number }) => (
  <Globe2 size={size} strokeWidth={STROKE} aria-hidden />
);

export const IconTemaMetodo = ({ size = 18 }: { size?: number }) => (
  <Scale size={size} strokeWidth={STROKE} aria-hidden />
);

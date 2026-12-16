import {
  ArrowDown,
  ArrowElbowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  ArrowUp,
  ArrowUpRight,
  ArrowsClockwise,
  Bandaids,
  Bank,
  BookOpen,
  CalendarDots,
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUp,
  ChartBar,
  ChartLine,
  Check,
  ClipboardText,
  Coin,
  Compass,
  Crane,
  Database,
  DownloadSimple,
  Envelope,
  FileText,
  FirstAid,
  Funnel,
  Gauge,
  Globe,
  HeartStraightBreak,
  Heartbeat,
  House,
  HourglassHigh,
  Info,
  List,
  MagnifyingGlass,
  MapPin,
  Newspaper,
  Path,
  Scales,
  ShieldCheck,
  TreeStructure,
  TrendUp,
  UserFocus,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "@phosphor-icons/react/ssr";
import type { Icon as IconaPhosphor, IconWeight } from "@phosphor-icons/react/dist/lib/types";
import type { ComponentType, CSSProperties } from "react";

/* Un unico posto per le icone del sito, sopra Phosphor (MIT).
 *
 * Perché Phosphor e non Tabler o Lucide: è l'unico dei tre con un asse di
 * peso (thin, light, regular, bold). Il design system regola il tratto a mano
 * (1,6-1,8) e con un set a spessore fisso quella regolazione non esiste: le
 * icone grosse restano leggere e quelle piccole si ingrassano. Qui il vecchio
 * `strokeWidth` diventa il peso corrispondente, così i 20 file che usavano
 * Tabler non cambiano una riga di JSX.
 *
 * Copertura verificata: 49 icone su 49 hanno un equivalente Phosphor
 * (elenco nelle 1512 icone dichiarate dal pacchetto 2.1.10).
 *
 * Import dal percorso /ssr del pacchetto: la variante client usa
 * createContext, che nelle pagine statiche (per esempio /fonti) non esiste e
 * faceva fallire la build. Le icone qui sono tutte decorative e ricevono
 * dimensione e peso da prop esplicite, quindi il contesto non serve.
 *
 * Le icone sono decorative: chi le usa passa aria-hidden e il testo accanto
 * porta il significato. Mai un'icona da sola a dire cosa fa un comando. */

type PropsIcona = {
  size?: number | string;
  /** Vecchia API Tabler: qui diventa il peso del tratto. */
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
  color?: string;
  "aria-hidden"?: boolean | "true" | "false";
  "aria-label"?: string;
};

/* Il tipo che i due componenti che memorizzano un'icona in una variabile si
   aspettavano da Tabler (`import type { Icon }`). */
export type Icon = ComponentType<PropsIcona>;

/* 1,6 (il tratto storico del sito) sta su regular: è il peso con cui Phosphor
   disegna a 24px un tratto di circa 1,5px. Sopra 2 diventa bold, sotto 1,2
   thin. Nessun uso attuale chiede fill o duotone. */
function pesoDaSpessore(spessore?: number): IconWeight {
  if (spessore === undefined) return "regular";
  if (spessore <= 1.2) return "thin";
  if (spessore >= 2) return "bold";
  return "regular";
}

function adatta(Icona: IconaPhosphor) {
  return function IconaAdattata({ strokeWidth, ...resto }: PropsIcona) {
    return <Icona weight={pesoDaSpessore(strokeWidth)} {...resto} />;
  };
}

export const IconArrowDown = adatta(ArrowDown);
export const IconArrowLeft = adatta(ArrowLeft);
export const IconArrowRight = adatta(ArrowRight);
export const IconArrowUp = adatta(ArrowUp);
export const IconArrowUpRight = adatta(ArrowUpRight);
export const IconBandage = adatta(Bandaids);
export const IconBook = adatta(BookOpen);
export const IconBuildingBank = adatta(Bank);
export const IconCalendarStats = adatta(CalendarDots);
export const IconChartBar = adatta(ChartBar);
export const IconChartLine = adatta(ChartLine);
export const IconCheck = adatta(Check);
export const IconChevronDown = adatta(CaretDown);
export const IconChevronLeft = adatta(CaretLeft);
export const IconChevronRight = adatta(CaretRight);
export const IconChevronUp = adatta(CaretUp);
export const IconClipboardList = adatta(ClipboardText);
export const IconCoin = adatta(Coin);
export const IconCompass = adatta(Compass);
export const IconCornerDownLeft = adatta(ArrowElbowDownLeft);
export const IconCrane = adatta(Crane);
export const IconDatabase = adatta(Database);
export const IconDownload = adatta(DownloadSimple);
export const IconExternalLink = adatta(ArrowSquareOut);
export const IconFileText = adatta(FileText);
export const IconFilter = adatta(Funnel);
export const IconFirstAidKit = adatta(FirstAid);
export const IconGauge = adatta(Gauge);
export const IconHome = adatta(House);
export const IconHourglassHigh = adatta(HourglassHigh);
export const IconInfoCircle = adatta(Info);
export const IconMail = adatta(Envelope);
export const IconMapPin = adatta(MapPin);
export const IconMenu2 = adatta(List);
export const IconNews = adatta(Newspaper);
export const IconRefresh = adatta(ArrowsClockwise);
export const IconRoute = adatta(Path);
export const IconScale = adatta(Scales);
export const IconSearch = adatta(MagnifyingGlass);
export const IconShieldCheck = adatta(ShieldCheck);
export const IconSitemap = adatta(TreeStructure);
export const IconTrendingUp = adatta(TrendUp);
export const IconUserPlus = adatta(UserPlus);
export const IconUserSearch = adatta(UserFocus);
export const IconUsers = adatta(Users);
export const IconWorld = adatta(Globe);
export const IconX = adatta(X);

/* Due simboli che prima dicevano la cosa sbagliata.
 *
 * IconHeartbeat (cuore che batte) stava sulla voce "mortali": un cuore che
 * batte è la vita, non la sua fine, e accanto a un numero di decessi si legge
 * come "salute". IconHeartX (cuore con la X) stava sul tema dei mortali e si
 * legge come "malattia cardiaca".
 *
 * Al loro posto UserMinus: una persona in meno. Neutro, astratto, coerente
 * con IconUsers che sullo stesso sito significa "lavoratori". */
export const IconMortali = adatta(UserMinus);
export const IconTemaMortali = adatta(UserMinus);

/* Restano esportati con il nome di prima perché sono citati nei componenti
   dei temi e delle schede: cambiare il simbolo, non il punto di chiamata. */
export const IconHeartbeat = adatta(Heartbeat);
export const IconHeartX = adatta(HeartStraightBreak);

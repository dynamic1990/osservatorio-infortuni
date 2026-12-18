import type { Metadata, Viewport } from "next";
import { DM_Sans, DM_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import "./design-system.css";
import "./raccontare-per-non-ripetere/scheda.css";
import { SiteNav } from "@/components/ui/site-nav";
import { Footer } from "@/components/ui/footer";
import { BackToTop } from "@/components/ui/back-to-top";
import { GlobalSearch } from "@/components/search/global-search";
import { Analytics } from "@vercel/analytics/next";
import { ConsentBanner } from "@/components/consent/consent-banner";
import { GoogleAnalyticsConsent } from "@/components/consent/google-analytics";

const SITO_URL = "https://www.osservatorioinfortuni.it";

// Tre famiglie, tre ruoli. Prima erano due, ed erano la stessa cosa: DM Sans
// faceva i titoli e il corpo, quindi un titolo era solo un paragrafo piu'
// grande. Un osservatorio che deve reggere un tono da inchiesta ha bisogno
// di una voce per la testata e di una per il testo.
//
// Source Serif 4 porta titoli e prosa lunga: e' un serif da lettura, non da
// rivista di moda, disegnato per il contrasto basso che serve sullo schermo.
// DM Sans resta per interfaccia, bottoni, filtri, didascalie: le cose che si
// toccano o si leggono in fretta. DM Mono segna ogni cifra, cosi' un numero
// si riconosce come numero prima di essere letto e le colonne restano ferme.
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-source-serif",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-dm-sans",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-dm-mono",
});

// Ambienti di anteprima (restyling) non devono essere indicizzati:
// evita contenuto duplicato e fughe di lavoro in corso.
const ANTEPRIMA_NON_INDICIZZABILE = process.env.RESTYLING_NOINDEX === "1";

export const metadata: Metadata = {
  metadataBase: new URL(SITO_URL),
  title: {
    default:
      "Osservatorio Infortuni sul Lavoro | Dati INAIL, Morti sul Lavoro e Incidenza per Regione",
    template: "%s | Osservatorio Infortuni",
  },
  description:
    "Piattaforma indipendente di trasparenza e monitoraggio statistico sugli infortuni sul lavoro in Italia: dati congiunturali a parità di periodo, media giornaliera dei morti sul lavoro, tassi di incidenza e gravità normalizzati sugli occupati, serie storica, benchmark europeo Eurostat, mappa del rischio territoriale e comparti produttivi ATECO. Realizzata da Ing. Damiano Salvati.",
  keywords: [
    "infortuni sul lavoro Italia",
    "morti sul lavoro",
    "dati INAIL",
    "statistiche infortuni",
    "sicurezza sul lavoro",
    "osservatorio infortuni",
    "incidenza infortuni regioni",
    "benchmark Eurostat infortuni",
    "infortuni in itinere",
  ],
  authors: [{ name: "Damiano Salvati" }],
  publisher: "Ing. Damiano Salvati",
  applicationName: "Osservatorio Infortuni sul Lavoro",
  category: "statistics",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITO_URL,
    siteName: "Osservatorio Infortuni sul Lavoro",
    title: "Osservatorio Infortuni sul Lavoro | Dati INAIL ed Eurostat",
    description:
      "Piattaforma indipendente di trasparenza e monitoraggio statistico sugli infortuni sul lavoro in Italia: dati congiunturali a parità di periodo, media giornaliera dei morti sul lavoro, tassi di incidenza e gravità, serie storica, benchmark UE e mappa del rischio territoriale.",
    locale: "it_IT",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Osservatorio Infortuni sul Lavoro: dati e indicatori statistici INAIL",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Osservatorio Infortuni sul Lavoro",
    description:
      "Monitoraggio indipendente degli infortuni sul lavoro in Italia: dati INAIL, media giornaliera dei morti, mappa del rischio e benchmark europeo.",
    images: ["/og-image.png"],
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/icon.png", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    other: [
      {
        rel: "apple-touch-icon-precomposed",
        url: "/apple-icon.png",
      },
    ],
  },
  robots: ANTEPRIMA_NON_INDICIZZABILE
    ? { index: false, follow: false, nocache: true }
    : {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-snippet": -1,
          "max-image-preview": "large",
          "max-video-preview": -1,
        },
      },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export const revalidate = 86_400;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${dmSans.variable} ${dmMono.variable} ${sourceSerif.variable}`}>
      <body>
        {/* Salto al contenuto: la barra ha undici voci e su desktop si
            attraversa solo da tastiera. Chi naviga con Tab deve poter
            arrivare ai dati senza passare per il menu ogni volta. */}
        <a href="#contenuto" className="skip-link">
          Vai al contenuto
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Osservatorio Infortuni sul Lavoro",
              description:
                "Piattaforma indipendente di trasparenza e monitoraggio statistico sugli infortuni sul lavoro in Italia: dati congiunturali, media giornaliera dei morti sul lavoro, tassi di incidenza e gravità, serie storica, benchmark europeo, mappa del rischio territoriale e comparti ATECO. Dati INAIL, ISTAT ed Eurostat.",
              publishes: "Ing. Damiano Salvati",
              inLanguage: "it-IT",
              url: SITO_URL,
            }),
          }}
        />
        <SiteNav />
        {/* Un solo landmark main per pagina. Prima lo avevano solo i report:
            le altre pagine aprivano il contenuto dentro un <div>, quindi i
            lettori di schermo non trovavano un punto di ingresso. */}
        <main id="contenuto">{children}</main>
        <Footer />
        <BackToTop />
        <GlobalSearch />
        <Analytics />
        <GoogleAnalyticsConsent />
        <ConsentBanner />
      </body>
    </html>
  );
}
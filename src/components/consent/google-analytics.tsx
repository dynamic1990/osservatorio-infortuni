"use client";

import Script from "next/script";
import { useEffect } from "react";
import { useConsenso } from "./use-consenso";

const GA_ID = "G-2YDDN3RN0K";

/**
 * Carica Google Analytics solo dopo il consenso.
 *
 * Prima della scelta questo componente non rende nulla: nessun tag
 * googletagmanager, nessuna richiesta verso Google. Con "rifiuta" non viene
 * mai caricato. Se la scelta viene revocata, il flag ga-disable ferma le
 * raccolte successive.
 */
export function GoogleAnalyticsConsent() {
  const consenso = useConsenso();
  const attivo = consenso === "granted";

  useEffect(() => {
    if (consenso === "sconosciuto") return;
    const w = window as unknown as {
      [key: string]: unknown;
      gtag?: (...args: unknown[]) => void;
    };
    w[`ga-disable-${GA_ID}`] = !attivo;
    if (typeof w.gtag === "function") {
      w.gtag("consent", "update", {
        analytics_storage: attivo ? "granted" : "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
  }, [attivo, consenso]);

  if (!attivo) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga-config" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('consent', 'default', {
            analytics_storage: 'granted',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
          });
          gtag('config', '${GA_ID}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}

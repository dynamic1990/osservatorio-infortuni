"use client";

import { useEffect, useState } from "react";

// Indice di pagina, ancorato alla destra su schermo largo e orizzontale su
// mobile. Serve dove una pagina e' lunga piu' di cinque schermate: senza,
// arrivare ai "fattori causali" significa scorrere a caso o indovinare un
// ancoraggio dal menu.
//
// Non e' una seconda navigazione del sito: e' la tavola del documento.
// Scroll-spy con IntersectionObserver invece che con eventi di scroll: un
// listener su scroll che legge offsetTop di otto sezioni a ogni frame
// costa quanto un grafico.

export interface VoceIndice {
  id: string;
  label: string;
}

export function PageIndex({ voci, etichetta = "In questa pagina" }: { voci: VoceIndice[]; etichetta?: string }) {
  const [attiva, setAttiva] = useState<string>(voci[0]?.id ?? "");

  useEffect(() => {
    const sezioni = voci
      .map((v) => document.getElementById(v.id))
      .filter((el): el is HTMLElement => el !== null);
    if (sezioni.length === 0) return;

    // Lo stato "visibile" va tenuto per tutte le sezioni, non solo per quelle
    // dell'ultimo callback: IntersectionObserver notifica solo i cambi, quindi
    // after un salto da ancoraggio l'elenco delle entry contiene solo la
    // sezione che entra e quella che esce. Prendendo la prima entry si finiva
    // per evidenziare la sezione sbagliata (verificato: clic su "Fattori
    // causali" accendeva "Profilo dei lavoratori").
    const visibili = new Set<string>();

    const scegli = () => {
      // Si sceglie la sezione piu' in basso tra quelle che hanno gia'
      // superato la linea di lettura (150px, sotto la testata e sotto
      // l'indice): e' quella che il lettore sta guardando. Prendere la piu'
      // in alto portava sempre alla sezione precedente, che ha top negativo.
      const linea = 150;
      const candidate = [...visibili]
        .map((idA) => ({ idA, top: document.getElementById(idA)?.getBoundingClientRect().top ?? Infinity }))
        .filter((c) => c.top <= linea)
        .sort((a, b) => b.top - a.top);
      if (candidate[0]) setAttiva(candidate[0].idA);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visibili.add(e.target.id);
          else visibili.delete(e.target.id);
        }
        scegli();
      },
      { rootMargin: "-150px 0px -35% 0px", threshold: 0 },
    );
    sezioni.forEach((s) => obs.observe(s));

    // Anche sul click: l'indice deve accendersi subito, senza aspettare che
    // l'observer consegni il primo frame dopo lo scroll fluido.
    const onClick = (ev: Event) => {
      const a = (ev.target as HTMLElement).closest("a[href^='#']");
      if (!a) return;
      const idTarget = a.getAttribute("href")?.slice(1);
      if (idTarget) setAttiva(idTarget);
    };
    document.addEventListener("click", onClick);

    return () => {
      obs.disconnect();
      document.removeEventListener("click", onClick);
    };
  }, [voci]);

  if (voci.length === 0) return null;

  return (
    <nav className="page-index" aria-label={etichetta}>
      <p className="page-index-titolo">{etichetta}</p>
      <ol>
        {voci.map((v) => (
          <li key={v.id}>
            <a
              href={`#${v.id}`}
              className={attiva === v.id ? "is-active" : undefined}
              aria-current={attiva === v.id ? "location" : undefined}
            >
              {v.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

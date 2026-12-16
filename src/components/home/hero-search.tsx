"use client";

import { IconSearch, IconArrowRight } from "@/components/ui/icone";

// Campo di ricerca della hero.
// Non esiste un secondo motore: il testo viaggia nell'evento che apre la
// palette globale (Ctrl+K), così i risultati sono sempre gli stessi.
export function HeroSearch({ compatta = false }: { compatta?: boolean }) {
  return (
    <form
      className={compatta ? "hero-search theme-search" : "hero-search"}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const campo = e.currentTarget.elements.namedItem("q") as HTMLInputElement | null;
        const testo = campo?.value?.trim() ?? "";
        if (!testo) return;
        window.dispatchEvent(
          new CustomEvent("osservatorio:apri-ricerca", { detail: { query: testo } }),
        );
      }}
    >
      <IconSearch size={compatta ? 16 : 17} strokeWidth={2} aria-hidden />
      <input
        type="search"
        name="q"
        placeholder={compatta ? "Cerca nel sito" : "Cerca un dato, un settore, una regione"}
        aria-label="Cerca nel sito"
      />
      <button type="submit" aria-label="Avvia la ricerca">
        <IconArrowRight size={16} strokeWidth={2.4} aria-hidden />
      </button>
    </form>
  );
}

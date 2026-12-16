"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { IconArrowRight, IconScale, IconSearch, IconShieldCheck, IconTrendingUp, IconX } from "@/components/ui/icone";
import type { Icon } from "@/components/ui/icone";

type AreaId = "dati-tendenze" | "sicurezza-vigilanza" | "normativa-tutele";

export interface ReportItem {
  href: string;
  name: string;
  title: string;
  date: string;
  isoDate: string;
  description: string;
  tags: string[];
  area: AreaId;
}

interface ReportExplorerProps {
  reports: ReportItem[];
  latestDate: string;
}

interface AreaMeta {
  label: string;
  description: string;
  icon: Icon;
}

const AREE: Record<AreaId, AreaMeta> = {
  "dati-tendenze": {
    label: "Dati e tendenze",
    description:
      "I numeri complessivi dell'Osservatorio: infortuni, malattie professionali e andamenti nel tempo.",
    icon: IconTrendingUp,
  },
  "sicurezza-vigilanza": {
    label: "Sicurezza e vigilanza",
    description:
      "Controlli, ispezioni e i luoghi di lavoro dove il rischio è più alto.",
    icon: IconShieldCheck,
  },
  "normativa-tutele": {
    label: "Normativa e tutele",
    description:
      "Le regole da conoscere quando accade un infortunio e come funziona il riconoscimento.",
    icon: IconScale,
  },
};

const AREE_IDS = Object.keys(AREE) as AreaId[];

export default function ReportExplorer({ reports, latestDate }: ReportExplorerProps) {
  const [area, setArea] = useState<AreaId | "tutti">("tutti");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    // Dal piu' recente al piu' vecchio. Prima l'ordine era quello scritto
    // nell'array, quindi un report del 10 dicembre poteva stare sopra uno
    // del 23 settembre e sotto uno del 19 ottobre: nessuna sequenza.
    return reports
      .filter((r) => {
        if (area !== "tutti" && r.area !== area) return false;
        if (!q) return true;
        const haystack = `${r.title} ${r.description} ${r.tags.join(" ")} ${r.name}`.toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => (a.isoDate < b.isoDate ? 1 : -1));
  }, [reports, area, query]);

  const countFor = (a: AreaId | "tutti") =>
    a === "tutti" ? reports.length : reports.filter((r) => r.area === a).length;

  const visibleAree = AREE_IDS.filter((a) => filtered.some((r) => r.area === a));

  const selectArea = (a: AreaId | "tutti") => {
    setArea(a);
    setQuery("");
    if (a !== "tutti") {
      requestAnimationFrame(() => {
        document
          .getElementById(`area-${a}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  };

  const reset = () => {
    setArea("tutti");
    setQuery("");
  };

  return (
    <div style={{ display: "grid", gap: "var(--space-6)" }}>
      {/* Filtri: area tematica + ricerca, stessa riga su desktop */}
      <section aria-label="Filtra i report" style={{ display: "grid", gap: "var(--space-3)" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "var(--space-2)",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "var(--space-2)",
              alignItems: "center",
            }}
          >
            <span className="metric-label" style={{ marginRight: "var(--space-1)" }}>
              Filtra per tema
            </span>
            <button
              type="button"
              className={`btn-pill ${area === "tutti" ? "active" : ""}`}
              aria-pressed={area === "tutti"}
              onClick={() => selectArea("tutti")}
            >
              Tutti
              <span style={{ marginLeft: 8, opacity: 0.75, fontSize: "0.8125rem" }}>{countFor("tutti")}</span>
            </button>
            {AREE_IDS.map((a) => (
              <button
                key={a}
                type="button"
                className={`btn-pill ${area === a ? "active" : ""}`}
                aria-pressed={area === a}
                onClick={() => selectArea(a)}
              >
                {AREE[a].label}
                <span style={{ marginLeft: 8, opacity: 0.75, fontSize: "0.8125rem" }}>{countFor(a)}</span>
              </button>
            ))}
          </div>

          <div
            role="search"
            style={{
              position: "relative",
              width: 280,
              maxWidth: "100%",
              minWidth: 200,
              marginLeft: "auto",
              flexShrink: 1,
            }}
          >
            <IconSearch
              aria-hidden="true"
              size={15}
              style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca nei report…"
              aria-label="Cerca nei report"
              style={{
                width: "100%",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-md)",
                background: "var(--color-raised)",
                color: "var(--color-text)",
                padding: "6px 30px 6px 32px",
                fontSize: "0.9375rem",
                minHeight: 34,
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Cancella la ricerca"
                style={{
                  position: "absolute",
                  right: 7,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--color-text-muted)",
                  display: "inline-flex",
                  padding: 4,
                }}
              >
                <IconX strokeWidth={1.6} aria-hidden="true" size={15} />
              </button>
            )}
          </div>
        </div>
      </section>

      <p role="status" style={{ margin: 0, color: "var(--color-text-muted)", fontSize: "0.875rem" }}>
        {filtered.length} report disponibili
        {area !== "tutti" ? ` · ${AREE[area].label}` : ""}
        {query.trim() ? ` · ricerca «${query.trim()}»` : ""}
        {" · "}aggiornati al {latestDate}
      </p>

      {filtered.length === 0 ? (
        <div className="card" style={{ display: "grid", gap: "var(--space-3)", justifyItems: "start" }}>
          <p style={{ margin: 0, fontWeight: 600 }}>Nessun report trovato.</p>
          <p style={{ margin: 0, color: "var(--color-text-soft)" }}>
            Prova con un&apos;altra parola chiave o togli il filtro per tema.
          </p>
          <button type="button" className="btn-pill" onClick={reset} style={{ cursor: "pointer" }}>
            Mostra tutti i report
          </button>
        </div>
      ) : (
        visibleAree.map((a) => {
          const meta = AREE[a];
          const areaItems = filtered.filter((r) => r.area === a);
          const isActiveFilter = area === a;
          return (
            <section
              key={a}
              id={`area-${a}`}
              aria-labelledby={`area-title-${a}`}
              className={`report-gruppo${isActiveFilter ? " is-active" : ""}`}
            >
              <div className="report-gruppo-head">
                <div className="report-gruppo-titolo">
                  <h2 id={`area-title-${a}`}>{meta.label}</h2>
                  <p>{meta.description}</p>
                </div>
                <span className="report-gruppo-conteggio">
                  {areaItems.length} {areaItems.length === 1 ? "report" : "report"}
                </span>
              </div>

              <div>
                {areaItems.map((report) => (
                  <article key={report.href} className="report-card">
                    <div className="report-card-top">
                      <span className="eyebrow" style={{ margin: 0 }}>{report.name}</span>
                      <time dateTime={report.isoDate} className="report-card-data">
                        {report.date}
                      </time>
                    </div>

                    <h3 className="report-card-title">
                      <Link href={report.href}>{report.title}</Link>
                    </h3>

                    <p className="report-card-desc">{report.description}</p>

                    <div className="report-card-foot">
                      <div className="report-card-tags" aria-label="Argomenti del report">
                        {report.tags.map((tag) => (
                          <span key={tag} className="tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <Link href={report.href} className="report-card-cta">
                        Leggi il report <IconArrowRight strokeWidth={1.6} aria-hidden="true" size={15} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
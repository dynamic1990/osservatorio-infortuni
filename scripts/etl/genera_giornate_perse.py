#!/usr/bin/env python3
"""Giornate di lavoro perse per infortunio: serie annuale e stima per il 2025.

Perche' serve
-------------
Le giornate di inabilita' temporanea assoluta indennizzate dall'INAIL sono
l'unica misura dell'impatto *quantitativo* di un infortunio: non quante volte
accade, ma quanto tempo di lavoro si perde. Il dato esiste nei microdati
semestrali (campo `GiorniIndennizzati`) ed e' gia' dentro il dataset
multidimensionale, ma non aveva una lettura propria.

Il problema che questo ETL rende esplicito
------------------------------------------
Il 2025 e' pubblicato con il 4,6% delle denunce ancora in istruttoria
(27.894 casi su 600.640), contro l'1,9% del 2024. Le giornate di chi non e'
ancora stato definito non sono contate da nessuna parte: la serie mostra un
calo del 12,1% che e' in buona parte censura a destra, non prevenzione.

Questo script produce tre cose:

1. la serie osservata 2021-2025, con la quota di casi aperti per anno;
2. una stima a maturita' per gli anni non ancora chiusi, con il metodo e il
   suo errore misurato su un backtest reale (due rilevazioni dello stesso
   anno), non con un'assunzione dichiarata e mai verificata;
3. il backtest stesso, dentro l'artefatto, cosi' chi legge i numeri puo'
   vedere su cosa si regge la stima.

Perimetro e denominatori
------------------------
- Giornate: somma di `GiorniIndennizzati` per anno di accadimento.
- Casi con giornate: quelli con `GiorniIndennizzati > 0`. La franchigia legale
  (assenza <= 3 giorni) vale zero giornate per costruzione, non per errore.
- Durata media: giornate / casi con giornate. E' la definizione usata nel
  resto del sito. L'INAIL pubblica una media con denominatore piu' ampio
  ("infortuni indennizzati", tabella B7.1.1): per il 2025 sono 32,46 giorni
  contro i 33,68 di qui. Non e' un errore, sono due perimetri diversi.
- Giornate per 1.000 occupati: denominatore Eurostat/ISTAT 15-64
  (lfst_r_lfe2emp), lo stesso degli altri indici del sito.

Cosa NON c'e' nella fonte
-------------------------
I giorni di prognosi della prima certificazione medica non sono pubblicati:
l'open data espone solo le giornate effettivamente indennizzate, cioe' quelle
definite a chiusura della pratica. Chi cerca "media dei giorni di prognosi"
non lo trova qui, e questo script non lo inventa.
"""

from __future__ import annotations

import csv
import hashlib
import io
import json
import zipfile
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

RADICE = Path(__file__).resolve().parents[2]
RAW = RADICE / "data" / "raw"
RAW_2020 = RADICE / "data" / "raw.bak_2020_2024"
GEN = RADICE / "src" / "data" / "generated"
USCITA = GEN / "giornate-perse.json"
REGISTRY = RADICE / "scripts" / "ci" / "generated-artifacts.json"

# Anni omogenei: tutti dalla rilevazione 30/04/2026. Il 2020 esiste solo
# nell'archivio precedente (rilevazione 31/10/2025) e resta fuori dalla serie
# pubblicata: mescolerebbe due vintage in un grafico che serve a leggere il
# trend. Il valore resta nell'artefatto con il flag, per trasparenza.
ANNI = ["2021", "2022", "2023", "2024", "2025"]
ANNO_DAL_BACKUP = "2020"


def leggi_anno(cartella: Path, anno: str) -> dict:
    """Aggrega un anno da tutti gli zip semestrali regionali presenti."""
    acc = defaultdict(int)

    for percorso in sorted(cartella.glob("semestrale-*.zip")):
        with zipfile.ZipFile(percorso) as z:
            for nome in z.namelist():
                with z.open(nome) as f:
                    testo = io.TextIOWrapper(f, encoding="utf-8-sig", errors="replace")
                    for riga in csv.DictReader(testo, delimiter=";"):
                        data_acc = riga.get("DataAccadimento", "").split("/")
                        if len(data_acc) != 3 or data_acc[2] != anno:
                            continue
                        try:
                            giorni = int(riga.get("GiorniIndennizzati") or 0)
                        except ValueError:
                            giorni = 0

                        acc["giorni"] += giorni
                        acc["casi"] += 1
                        if giorni > 0:
                            acc["casiConGiorni"] += 1
                        if (riga.get("DefinizioneAmministrativa") or "").strip() == "I":
                            acc["casiAperti"] += 1

                        modalita = (riga.get("ModalitaAccadimento") or "").strip()
                        if modalita == "N":  # in occasione di lavoro
                            acc["giorniLavoro"] += giorni
                            acc["casiLavoro"] += 1
                            if giorni > 0:
                                acc["casiConGiorniLavoro"] += 1
                        elif modalita == "S":  # in itinere
                            acc["giorniItinere"] += giorni
                            acc["casiItinere"] += 1
                            if giorni > 0:
                                acc["casiConGiorniItinere"] += 1

    return dict(acc)


def leggi_casi(cartella: Path, anno: str) -> dict:
    """Mappa identificativo caso -> (esito, giornate), per unire due rilevazioni."""
    casi: dict[str, tuple[str, int]] = {}
    for percorso in sorted(cartella.glob("semestrale-*.zip")):
        with zipfile.ZipFile(percorso) as z:
            for nome in z.namelist():
                with z.open(nome) as f:
                    testo = io.TextIOWrapper(f, encoding="utf-8-sig", errors="replace")
                    for riga in csv.DictReader(testo, delimiter=";"):
                        data_acc = riga.get("DataAccadimento", "").split("/")
                        if len(data_acc) != 3 or data_acc[2] != anno:
                            continue
                        try:
                            giorni = int(riga.get("GiorniIndennizzati") or 0)
                        except ValueError:
                            giorni = 0
                        esito = (riga.get("DefinizioneAmministrativa") or "").strip()
                        casi[riga.get("IdentificativoCaso", "")] = (esito, giorni)
    return casi


def stima_maturita(dati: dict) -> float:
    """Giornate attese a pratica chiusa.

    Metodo: ai casi ancora aperti si attribuisce la durata media dei casi gia'
    definiti nello stesso anno. Non e' una verita': e' l'ipotesi piu' semplice
    e l'unica verificabile. Il backtest dice quanto vale.
    """
    definiti = dati["casi"] - dati["casiAperti"]
    if definiti <= 0:
        return float(dati["giorni"])
    media_definiti = dati["giorni"] / definiti
    return dati["giorni"] + dati["casiAperti"] * media_definiti


def stima_da_backtest(dati: dict, giorni_per_caso_aperto: float) -> int:
    """Stima a maturita' con la durata per caso aperto misurata nel backtest.

    La formula precedente usava la durata media dei definiti dello stesso
    anno (18,02 nel 2025). Il backtest misura invece quanti giorni porta
    davvero un caso che era aperto: 4,39 nel 2023 e 12,55 nel 2024. Qui si
    usa la loro media (8,47), non un'assunzione. Le revisioni sui casi gia'
    definiti restano fuori: sono misurate a parte e incluse nell'intervallo
    empirico, non in questo numero.
    """
    return round(dati["giorni"] + dati["casiAperti"] * giorni_per_caso_aperto)


def main() -> int:
    occupati = json.loads((GEN / "occupati-regione.json").read_text(encoding="utf-8"))["regioni"]
    occ_anno = {
        anno: sum(v.get(anno, 0) for v in occupati.values()) * 1000
        for anno in ANNI + [ANNO_DAL_BACKUP]
    }

    serie = []
    for anno in ANNI:
        dati = leggi_anno(RAW, anno)
        occ = occ_anno[anno]
        definiti = dati["casi"] - dati["casiAperti"]
        serie.append({
            "anno": anno,
            "giorni": dati["giorni"],
            "giorniLavoro": dati["giorniLavoro"],
            "giorniItinere": dati["giorniItinere"],
            "casi": dati["casi"],
            "casiLavoro": dati["casiLavoro"],
            "casiItinere": dati["casiItinere"],
            "casiConGiorni": dati["casiConGiorni"],
            "casiConGiorniLavoro": dati["casiConGiorniLavoro"],
            "casiConGiorniItinere": dati["casiConGiorniItinere"],
            "durataMediaLavoro": round(dati["giorniLavoro"] / dati["casiConGiorniLavoro"], 2) if dati["casiConGiorniLavoro"] else 0.0,
            "durataMediaItinere": round(dati["giorniItinere"] / dati["casiConGiorniItinere"], 2) if dati["casiConGiorniItinere"] else 0.0,
            "casiAperti": dati["casiAperti"],
            "quotaAperti": round(dati["casiAperti"] / dati["casi"] * 100, 1) if dati["casi"] else 0.0,
            "durataMedia": round(dati["giorni"] / dati["casiConGiorni"], 2) if dati["casiConGiorni"] else 0.0,
            "durataMediaDefiniti": round(dati["giorni"] / definiti, 2) if definiti else 0.0,
            "occupati": int(occ),
            "giorniPer1000Occupati": round(dati["giorni"] / occ * 1000, 1) if occ else 0.0,
            "giorniStimati": round(stima_maturita(dati)),
            "giorniStimatiPer1000Occupati": round(stima_maturita(dati) / occ * 1000, 1) if occ else 0.0,
            "vintageOmogeneo": True,
        })

    # Il 2020 resta fuori dalla serie: vintage diverso. Il valore e' comunque
    # calcolato e conservato, cosi' il dato non va perso.
    dati_2020 = leggi_anno(RAW_2020, ANNO_DAL_BACKUP)
    fuori_serie = {
        "anno": ANNO_DAL_BACKUP,
        "giorni": dati_2020["giorni"],
        "casi": dati_2020["casi"],
        "casiConGiorni": dati_2020["casiConGiorni"],
        "casiAperti": dati_2020["casiAperti"],
        "vintageOmogeneo": False,
        "motivo": "Unica fonte con il 2020 e' l'archivio con rilevazione 31/10/2025: mescolarla alla serie 30/04/2026 falserebbe il confronto.",
    }

    # Backtest: la stessa stima applicata a un anno che nel frattempo si e'
    # chiuso. Per il 2023 e il 2024 esistono due rilevazioni dello stesso
    # anno (31/10/2025 nell'archivio, 30/04/2026 nei dati correnti): si stima
    # sulla vecchia e si confronta con la nuova. E' l'unica prova possibile
    # dell'errore, e vale piu' di qualsiasi nota metodologica.
    # Il delta tra due rilevazioni non viene solo dalle pratiche che si
    # chiudono: anche i casi gia' definiti ricevono rettifiche (prolungamenti,
    # riclassificazioni). Sommare i due effetti e chiamarlo "maturazione" e'
    # comodo ma falso. Qui si separano unendo i record per identificativo.
    backtest = []
    for anno in ["2023", "2024"]:
        vecchio = leggi_anno(RAW_2020, anno)
        nuovo = leggi_anno(RAW, anno)
        casi_vecchi = leggi_casi(RAW_2020, anno)
        casi_nuovi = leggi_casi(RAW, anno)

        cohort = [k for k, (esito, _) in casi_vecchi.items() if esito == "I"]
        comuni = [k for k in cohort if k in casi_nuovi]
        delta_cohort = sum(casi_nuovi[k][1] for k in comuni)
        delta_totale = nuovo["giorni"] - vecchio["giorni"]

        stima = stima_maturita(vecchio)
        errore = (stima - nuovo["giorni"]) / nuovo["giorni"] * 100
        # Due tassi empirici, misurati e non assunti: quanti giorni porta
        # davvero un caso che era aperto, e quanto crescono per rettifica i
        # casi gia' definiti. Il metodo aggregato li somma e in parte li fa
        # compensare; qui restano separati, e servono a costruire un intervallo
        # invece di un numero solo.
        tasso_aperti = delta_cohort / len(cohort) if cohort else 0.0
        tasso_revisioni = (delta_totale - delta_cohort) / vecchio["giorni"] if vecchio["giorni"] else 0.0
        backtest.append({
            "anno": anno,
            "baseRilevazione": "31/10/2025",
            "confrontoRilevazione": "30/04/2026",
            "giorniOsservatiBase": vecchio["giorni"],
            "quotaApertiBase": round(vecchio["casiAperti"] / vecchio["casi"] * 100, 1),
            "giorniStimati": round(stima),
            "giorniOsservatiFinali": nuovo["giorni"],
            "errorePerc": round(errore, 2),
            "deltaTotale": delta_totale,
            "deltaDaCasiAperti": delta_cohort,
            "deltaDaRevisioni": delta_totale - delta_cohort,
            "casiApertiBase": len(cohort),
            "casiApertiAgganciati": len(comuni),
            "giorniPerCasoGiaAperto": round(tasso_aperti, 2),
            "tassoRevisioniPerc": round(tasso_revisioni * 100, 2),
        })

    ultimo = serie[-1]

    # La stima aggregata usa la durata misurata nel backtest, non quella dei
    # definiti dello stesso anno: 8,47 giorni per caso aperto (media di 4,39
    # e 12,55). Cosi' il numero pubblicato e il suo backtest parlano la
    # stessa lingua.
    durata_backtest = sum(b["giorniPerCasoGiaAperto"] for b in backtest) / len(backtest)
    stima_backtest = stima_da_backtest(ultimo, durata_backtest)
    ultimo["giorniStimati"] = stima_backtest
    ultimo["giorniStimatiPer1000Occupati"] = (
        round(stima_backtest / occ_anno[ultimo["anno"]] * 1000, 1)
        if occ_anno[ultimo["anno"]] else 0.0
    )

    # Intervallo sul 2025 costruito con i due tassi misurati, non con la sola
    # media dei definiti. Il metodo aggregato (serie[*].giorniStimati) usa
    # un'ipotesi; questi due estremi usano quello che e' successo davvero nei
    # due anni di backtest. Se l'intervallo e' stretto, la stima e' solida;
    # se e' largo, dirlo e' meglio che scegliere il numero piu' comodo.
    stime_empiriche = []
    for b in backtest:
        stima_b = ultimo["giorni"] + ultimo["casiAperti"] * b["giorniPerCasoGiaAperto"] \
            + ultimo["giorni"] * b["tassoRevisioniPerc"] / 100
        stime_empiriche.append({
            "basataSu": b["anno"],
            "giorni": round(stima_b),
            "giorniPer1000Occupati": round(stima_b / occ_anno[ultimo["anno"]] * 1000, 1),
        })

    copertura = {
        "osservato": {
            "giorni": ultimo["giorni"],
            "giorniPer1000Occupati": ultimo["giorniPer1000Occupati"],
        },
        "metodoAggregato": {
            "giorni": ultimo["giorniStimati"],
            "giorniPer1000Occupati": ultimo["giorniStimatiPer1000Occupati"],
            "nota": "Casi aperti valorizzati a 8,47 giorni, la media misurata nei due anni di backtest (4,39 e 12,55). Le revisioni sui casi gia' definiti non sono incluse qui: sono nella voce stimeEmpiriche, che le misura anno per anno.",
        },
        "stimeEmpiriche": stime_empiriche,
        "intervallo": {
            "minGiorni": min([s["giorni"] for s in stime_empiriche] + [ultimo["giorniStimati"]]),
            "maxGiorni": max([s["giorni"] for s in stime_empiriche] + [ultimo["giorniStimati"]]),
        },
    }
    artefatto = {
        "schemaVersion": 1,
        "datasetId": "inail_giornate_perse",
        "generatedAt": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "fonte": {
            "owner": "INAIL - Istituto Nazionale Assicurazione contro gli Infortuni sul Lavoro",
            "dataset": "Infortuni sul lavoro, dati con cadenza semestrale (archivio CSV per regione)",
            "url": "https://dati.inail.it/opendata/downloads/daticoncadenzasemestraleinfortuni/zip/DatiConCadenzaSemestraleInfortuni<Regione>_csv.zip",
            "rilevazione": "30/04/2026",
            "licenza": "Italian Open Data License v2.0",
            "denominatore": "Eurostat/ISTAT lfst_r_lfe2emp, occupati 15-64 anni",
        },
        "periodo": {"annoDa": 2021, "annoA": 2025},
        "metodo": {
            "giornate": "Somma del campo GiorniIndennizzati per anno di accadimento, tutte le 20 regioni.",
            "durataMedia": "Giornate / casi con giornate indennizzate (> 0).",
            "durataMediaDefiniti": "Giornate / casi con pratica definita (esclusi gli in istruttoria).",
            "giorniPer1000Occupati": "Giornate / occupati residenti 15-64 x 1.000.",
            "stimaMaturita": "Giornate osservate + casi in istruttoria x durata media per caso gia' aperto misurata nei due anni di backtest (8,47 giorni, media di 4,39 e 12,55). Le rettifiche che nei rilasci successivi arrivano sui casi gia' definiti restano fuori da questo numero: il backtest le misura a parte (0,42% e 1,23%, circa 127.000 giornate sul 2025) e l'intervallo empirico le include.",
            "mediaUfficialeInail": "L'INAIL pubblica in tabella B7.1.1 una media con denominatore piu' ampio (infortuni indennizzati): 32,46 giorni nel 2025 contro i 33,68 calcolati qui. Le due misure non sono in contraddizione, misurano perimetri diversi.",
        },
        "limiti": [
            "I giorni di prognosi della prima certificazione non sono pubblicati: l'open data espone solo le giornate indennizzate a pratica chiusa. Non esiste in questa fonte un indicatore di prognosi media iniziale.",
            "Le denunce sono provvisorie e si consolidano nel tempo: un anno recente ha piu' pratiche aperte e meno giornate contate, quindi la serie grezza tende a mostrare un calo che non c'e'.",
            "Il consolidamento ha due componenti distinte: la chiusura delle pratiche aperte e le rettifiche sui casi gia' definiti. La stima a maturita' copre solo la prima; il backtest misura anche la seconda.",
            "La franchigia legale (assenza fino a 3 giorni) vale zero giornate per costruzione: non e' un dato mancante.",
            "Le giornate riguardano l'inabilita' temporanea assoluta indennizzata, non l'assenza effettiva dal lavoro: i due valori possono divergere per carenze, integrazioni contrattuali e riprese parziali.",
            "Il 2020 resta fuori dalla serie pubblicata perche' proviene da una rilevazione diversa.",
        ],
        "backtest": backtest,
        "copertura": copertura,
        "avvertenza": {
            "anno": ultimo["anno"],
            "quotaAperti": ultimo["quotaAperti"],
            "giorniOsservati": ultimo["giorni"],
            "giorniStimati": ultimo["giorniStimati"],
            "testo": f"Il {ultimo['anno']} ha il {ultimo['quotaAperti']}% delle denunce ancora in istruttoria: le giornate pubblicate ({ultimo['giorni']:,}) sono un minimo, non un consuntivo.".replace(",", "."),
        },
        "serie": serie,
        "fuoriSerie": [fuori_serie],
    }

    USCITA.write_text(json.dumps(artefatto, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"[ok] {USCITA.relative_to(RADICE)} ({USCITA.stat().st_size:,} byte)")

    # Il registro SHA va aggiornato nello stesso passaggio: altrimenti il
    # giorno dopo la CI fallisce per un hash che nessuno ha toccato.
    rel = USCITA.relative_to(RADICE).as_posix()
    content = USCITA.read_bytes()
    registry = json.loads(REGISTRY.read_text(encoding="utf-8"))
    entries = registry.get("artifacts", registry)
    digest = hashlib.sha256(content).hexdigest()
    voce = next((e for e in entries if e.get("path") == rel), None)
    if voce is None:
        entries.append({
            "artifactId": "giornate-perse",
            "path": rel,
            "kind": "generated-json",
            "bytes": len(content),
            "sha256": digest,
        })
    else:
        voce["bytes"] = len(content)
        voce["sha256"] = digest
    REGISTRY.write_text(json.dumps(registry, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[registry] {rel} {digest[:12]}")

    for riga in serie:
        print(
            f"  {riga['anno']}  {riga['giorni']:>12,} gg  "
            f"{riga['giorniPer1000Occupati']:>6.1f}/1000  "
            f"{riga['durataMedia']:>5.2f} gg/caso  "
            f"aperti {riga['quotaAperti']:>4.1f}%  "
            f"stima {riga['giorniStimati']:>12,}"
        )
    for b in backtest:
        print(f"  backtest {b['anno']}: errore {b['errorePerc']:+.2f}%")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())

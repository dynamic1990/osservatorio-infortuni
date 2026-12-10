# Audit TOTALE coerenza dati — 2026-12-10

Verifica automatica (script `scripts/audit/audit_dati.py`) dei dataset generati contro RULES.md.
Esiti: **37 OK**, **0 FAIL**, **0 segnalazioni**, **2 info**.

| Area | Voce | Esito | Nota |
|---|---|---|---|
| Home / serie decennale | generatedAt presente | OK | 2026-09-23T17:57:07+00:00 |
| Home / serie decennale | un punto per anno (2014-2024) | OK | 12 anni, da 2014 a 2025 |
| Home / serie decennale | unita indice | OK | UI dichiara ‰ occ. (serie-decennale-widget.tsx:91,110,125) e metodologia con denominatore ISTAT/Eurostat lfst_r_lfe2emp |
| Home / serie decennale | mortali 2024 (riferimento Infor.MO) | INFO | valore=1239 — deve restare distinto dai casi analizzati Infor.MO 2024 |
| Home / congiunturale | freschezza dichiarata | OK | UI dichiara 'Dati da inizio anno (YTD), aggiornati a giugno 2026' (hero-congiunturale-kpi.tsx:112) |
| Home / congiunturale | periodo dichiarato | OK | Gennaio - Ottobre |
| Home / congiunturale | delta totale | OK | delta +21545 (+4.33%) coerente |
| Home / congiunturale | delta lavoro | OK | delta +16907 (+4.09%) coerente |
| Home / congiunturale | delta itinere | OK | delta +4638 (+5.53%) coerente |
| Home / congiunturale | delta mortali | OK | delta +55 (+6.14%) coerente |
| Home / congiunturale | delta mortaliLavoro | OK | delta +22 (+3.35%) coerente |
| Home / congiunturale | delta mortaliItinere | OK | delta +33 (+13.81%) coerente |
| Home / congiunturale | totale = lavoro+itinere anno2025 | OK | 497341 vs 497341 |
| Home / congiunturale | totale = lavoro+itinere anno2026 | OK | 518886 vs 518886 |
| Home / congiunturale | mortali = lavoro+itinere anno2025 | OK | 896 vs 896 |
| Home / congiunturale | mortali = lavoro+itinere anno2026 | OK | 951 vs 951 |
| Home / indice incidenza | generatedAt presente | OK | 2026-11-11T07:07:16+00:00 |
| Home / indice incidenza | unita indice | OK | UI dichiara 'per 1.000 occ.' e metodologia (regioni-incidenza-section.tsx:252,638) |
| Malattie / nazionale | generatedAt presente | OK | 2026-12-10T22:48:54+00:00 |
| Malattie / nazionale | totale = 2025+2026 | OK | 175888 vs 175888 |
| Malattie / nazionale | M+F = totale | OK | 175888 vs 175888 |
| Malattie / nazionale | delta I semestre | OK | delta +12900 (+15.83%) coerente |
| Malattie / serie mensile | somma mesi 2025 | OK | 81494 vs 81494 |
| Malattie / serie mensile | somma mesi 2026 | OK | 94394 vs 94394 |
| Malattie / categorie | somma categorie <= totale | OK | 175888 vs 175888 (top 20, atteso <=) |
| Malattie / categorie | base del delta presente per ogni categoria | OK | anno2025 e anno2026 presenti su tutte le categorie |
| Malattie / categorie | delta memorizzato coerente con anno2026-anno2025 | OK | nessun delta memorizzato da confrontare |
| Vigilanza / serie | generatedAt presente | OK | 2026-09-03T14:45:00+00:00 |
| Vigilanza / patente crediti | campi presenti | OK | {"attivaDa": "1 ottobre 2024", "obbligatoriaDa": "1 gennaio 2025", "rilasciate": 479020, "sanzioniAssenza": 1088, "revoc |
| Casi mortali / serie | generatedAt presente | OK | 2026-11-11T21:04:42.699313+00:00 |
| Casi mortali / serie | casi analizzati 2024 (riferimento) | INFO | casiAnalizzati=249, mortaliNazionali=1239 — distinguo dichiarato in pagina |
| Benchmark UE / ranking | generatedAt presente | OK | 2026-12-10T22:49:10+00:00 |
| Benchmark UE / ranking | ultimoAnno dichiarato | OK | 2024 |
| Benchmark UE / ranking | Italia presente | OK | {"codice": "IT", "nome": "Italia", "tassoIncidenzaStandardizzato": 2.64, "isItaly": true, "isEU": false} |
| Benchmark UE / ranking | unita dichiarata | OK | Tasso di incidenza standardizzato per 100.000 occupati (infortuni mortali) |
| Denominatori / occupati | occupati-regione.json unita dichiarata | OK | migliaia |
| Denominatori / occupati | occupati-regione.json fonte dichiarata | OK | Eurostat lfst_r_lfe2emp (occupati 15-64, migliaia) - base ISTAT RCFL |
| Denominatori / occupati | occupati-settore.json unita dichiarata | OK | migliaia |
| Denominatori / occupati | occupati-settore.json fonte dichiarata | OK | Eurostat (occupati 15-64 per sezione NACE A-U), proiezione 2025 su crescita occu |

---

Legenda: OK = coerente · FAIL = incoerenza da correggere · SEGNALAZIONE = da verificare in UI · INFO = riferimento.
# Osservatorio Infortuni

Progetto civico open source per rendere leggibili i dati sugli infortuni sul lavoro in Italia.

La banca dati INAIL è ricchissima ma di difficile lettura: dataset enormi, codici al posto dei nomi, nessuna vista sintetica. Osservatorio Infortuni la valorizza al massimo, con grafici e analisi che permettono una lettura facile e approfondita: serie storiche, andamenti per settore e territorio, modalità di accadimento, esiti.

## Cosa trovi nel sito

- **Home**: andamento congiunturale, serie storica, territorio, comparti ATECO, demografia e benchmark europeo.
- **Analisi delle cause**: archivio analizzato Infor.MO di INAIL, con dinamiche e fattori causali aggregati, incrocio causa &times; settore economico.
- **Malattie professionali**: denunce e decessi riconosciuti, con il perimetro dichiarato nella pagina.
- **Vigilanza**: rapporti annuali INL e indicatori sull'attività ispettiva.
- **Calcolatore del costo**: stima orientativa per scenari, non una valutazione contabile o legale.
- **Radar degli infortuni sul lavoro**: rassegna quotidiana da Google News RSS, filtrata con un punteggio interno di pertinenza. Non è una statistica ufficiale.

## Copertura dei dati

Copertura verificata al 2026-12-10 per la base INAIL e aggiornata nel registro delle fonti:

- **Serie storica consolidata 2021-2025**: dataset semestrali regionali INAIL (file CSV), tutte le 20 regioni, ~3,05 milioni di record (rilevazione 31/10/2026), con definizione amministrativa, indennizzo e giorni indennizzati.
- **Congiuntura mensile 2025-2026**: CSV mensili regionali INAIL, **tutte le 20 regioni** (gennaio-ottobre per entrambi gli anni, vintage 31/10/2026). L'API REST mensile non viene usata: rifiuta i nomi delle regioni con il trattino e coprirebbe 16-17 regioni su 20.
- Analisi per: tempo (serie storiche), luogo (regione/provincia ISTAT), persona (età, genere), modalità (in occasione di lavoro / in itinere, con/senza mezzo di trasporto), settore (ATECO), esito.

Limiti noti: la cadenza mensile non pubblica novembre-dicembre dell'anno precedente, quindi la serie congiunturale si ferma a ottobre per entrambi gli anni; ogni anno è letto alla propria rilevazione, a pari ritardo dalla fine del periodo. Le denunce non coincidono automaticamente con gli infortuni definiti e indennizzati. Ogni pagina dichiara il proprio perimetro, la data del dato e le discontinuità note.

Limiti della cronaca (Radar):
- **Lo stesso evento può comparire più volte.** Il raggruppamento unisce due articoli solo quando condividono un aggancio forte (nome, età, luogo o dinamica); se due testate raccontano lo stesso fatto con dettagli diversi, l'evento può restare in più voci. Il conteggio è un indicatore della cronaca, non un archivio statistico.
- **Eventi distinti nello stesso territorio.** Due fatti diversi nello stesso comune o nella stessa provincia possono finire in una sola voce se condividono un aggancio forte, per esempio un'impalcatura. Il caso visto a Mazara del Vallo: il gruppo del 40enne comprendeva anche un ferito di Licata e un grave di Lampedusa, tre fatti distinti ora separati. Un falso positivo con lo stesso esito resta possibile; il numero di eventi non coincide quindi con il numero di vittime.
- **Cordoglio contro «è grave».** Nelle località fuori elenco un articolo di cordoglio e uno su un ferito grave nello stesso paese possono ancora essere uniti come follow-up dello stesso fatto; il testo è identico a quello di una persona morta dopo un ferimento grave, quindi stringere la regola romperebbe anche casi veri.

## Principi

Le regole valide in tutta l'app (nessun aggregato multi-anno, separazione lavoro/itinere, coerenza cromatica filtri-grafici) sono in **[docs/RULES.md](docs/RULES.md)**. Da leggere prima di aggiungere o modificare una pagina.

- Nessun numero senza fonte e data.
- Nessun dato inventato o dimostrativo nelle pagine pubbliche.
- Un segnale non è una colpa: un aumento delle denunce può dipendere da più vigilanza, più consapevolezza o cambi normativi.
- I confronti usano solo misure compatibili (stesso perimetro, stessa definizione).
- Se una fonte non risponde, il problema resta visibile.
- Privacy: nessuna pubblicazione di casi singoli, solo aggregazioni.

## Fonti principali

| Fonte | Dato | Formato | Cadenza |
|-------|------|---------|---------|
| INAIL Open Data | Infortuni (record per record) | API REST JSON | Mensile / semestrale |
| INAIL Open Data | Malattie professionali | CSV / API | Mensile / semestrale |
| Eurostat ESAW | Benchmark europeo | JSON-stat API | Annuale |
| ISTAT / Eurostat | Denominatori occupati | JSON-stat API | Trimestrale / annuale |
| INL | Rapporti di vigilanza | PDF | Annuale |
| Google News RSS | Radar editoriale | RSS XML | Quotidiana |

Il registro completo, con URL, copertura, note metodologiche e stato di integrazione, è disponibile nella [pagina Fonti](https://www.osservatorioinfortuni.it/fonti).

## Aggiornamento e controllo delle fonti

Il sito pubblica snapshot verificati, non interroga le API in tempo reale durante la navigazione. Un audit automatico, separato dal Radar e schedulato dal Gateway (automazione mensile, non GitHub Actions), controlla il 15 di ogni mese gli endpoint delle fonti ufficiali. L'audit confronta le risposte con la baseline precedente e segnala possibili cambiamenti, ma non inserisce nuovi dati senza una revisione.

### Testo dei dataset Infor.MO

Le narrative dei casi Infor.MO arrivano dall'API INAIL passando per più conversioni di codifica. Il 15 dicembre 2026 otto file in `public/data/` contenevano 465 stringhe con UTF-8 letto come Latin-1 ("attivitÃ industriali", "Altro (var. energia) â€¦"). La riparazione sta in `scripts/etl/ripara_encoding_informo.py`: è idempotente e tocca solo i valori di testo, mai chiavi, conteggi o struttura. `scripts/audit/audit_dati.py` ora fallisce se una stringa doppiamente codificata torna nei file pubblicati, così il difetto non può ripresentarsi in silenzio.

## Struttura

- `src/app/` pagine e API
- `src/components/` interfaccia e grafici
- `src/data/generated/` snapshot verificati
- `scripts/etl/` aggiornamento fonti (Python)
- `docs/` metodo, architettura, note legali
- `scripts/audit/` controllo periodico delle fonti, non distruttivo
- `tests/` controlli automatici

## Sviluppo

```bash
npm ci
npm run dev
```

Script ETL:

```bash
python3 scripts/etl/inail_infortuni_snapshot.py --regione Lazio --anno 2025 --mese 01
```

Controllo leggero delle fonti:

```bash
npm run audit:sources
```

Lo stesso controllo viene eseguito automaticamente il 15 di ogni mese (automazione
mensile del Gateway) e può essere avviato a mano con il comando sopra. Ogni
esecuzione produce un report leggibile.
Un errore di rete o una fonte non raggiungibile rende l'esito negativo;
avvisi e cambiamenti di contenuto restano invece nel report per la revisione.

L'audit non modifica i dataset pubblicati. Per rigenerare uno snapshot o cambiare il perimetro dei dati, leggere prima `docs/RULES.md` e la documentazione dello script interessato.

## Licenza

Codice sotto [GNU Affero General Public License v3.0](LICENSE). I dati di terzi (INAIL, Eurostat, ISTAT, INL) restano sotto le rispettive licenze pubbliche.

## Contribuire

Issue e pull request benvenute. Prima di intervenire leggere `docs/RULES.md` (regole su dati e interfaccia) e `docs/LEGAL_AND_ETHICS.md` (limiti e responsabilità).

## Sito live

https://www.osservatorioinfortuni.it

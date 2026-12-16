# Osservatorio Infortuni — Design System

Questo documento descrive il sistema **che il codice usa**. I valori sono quelli
in `src/app/design-system.css` e `src/app/layout.tsx`; se divergono, ha ragione
il codice e va corretto questo file.

Il riferimento vivo è la pagina interna `/design-system`, che mostra i campioni
leggendoli dai token reali.

## Cosa cambiato e perché

Il progetto ha attraversato tre riferimenti: WIRED (settembre 2026),
Databricks (dicembre 2026) e, dalla stessa settimana, una sintesi con una
voce editoriale propria.

La lezione di quelle migrazioni è una sola, e vale più dell'estetica: **un
documento di design che non corrisponde al CSS è peggio di nessun documento**,
perché qualcuno lo prenderà per buono. Il vecchio DESIGN.md dichiarava carta
bianca e grazie mentre il CSS implementava navy e raggi da 20px. La
contraddizione non era un dettaglio: era la causa dell'effetto "fatto da una
macchina", perché due sistemi convivevano e nessuno dei due vinceva.

Oggi c'è un sistema solo. I debiti residui sono dichiarati in fondo.

## Base

Nome interno: **v3.3**, "inchiesta e registro".

- **Registro**: la pagina è un documento pubblico, non una landing. Niente
  slogan, niente card decorative, niente ombre.
- **Inchiesta**: la gerarchia racconta cosa conta. Un numero senza la sua fonte,
  il suo periodo e i suoi limiti non è un dato, è un'illustrazione.
- **Ingegneria**: le regole sono verificabili. I contrasti sono calcolati, le
  scale sono contate, i valori stanno nei token.

### Base dichiarata e varianti (Regola 5 di `RULES.md`)

La Regola 5 chiede un riferimento esplicito e vieta i sistemi ibridi. Qui la
base è dichiarata e le varianti sono tre, elencate, non accidentali:

- **Base**: Databricks — https://getdesign.md/databricks/design-md
  (griglia, geometria squadrata, superfici per fasce, mono per i dati).
- **Variante 1**: hairline al posto delle card, da WIRED
  (https://getdesign.md/wired/design-md) e Palantir.
- **Variante 2**: il rosso riservato al dato invece che all'azione generica.
- **Variante 3**: serif nei titoli. Databricks usa una sola famiglia; qui la
  separazione fra titolo e corpo è il segno che la pagina è un documento.

Se una variante nuova serve, va aggiunta a questo elenco. Una variante non
dichiarata è un'incoerenza.

## Colori

Token in `src/app/design-system.css`. Nessun valore esadecimale va scritto nei
componenti.

### Superfici

| Token | Valore | Uso |
|---|---|---|
| `--color-bg` | `#ffffff` | fondo pagina |
| `--color-surface` | `#f9f7f4` | carta calda, fasce |
| `--color-surface-2` | `#eeede9` | pietra: filtri a riposo |
| `--color-raised` | `#ffffff` | superficie di un pannello |
| `--color-navy-deep` | `#0b2026` | unico blocco scuro della home |
| `--color-navy-panel` | `#143d4a` | separatori dentro il navy |

Le sezioni si separano con **hairline da 1px**, non con bordi o ombre. Le ombre
restano solo sui menu a comparsa, dove separano davvero.

### Inchiostro

| Token | Valore | Contrasto su bianco |
|---|---|---|
| `--color-text` | `#1b3139` | 13,59:1 |
| `--color-text-soft` | `#5a6f77` | 5,28:1 |
| `--color-text-muted` | `#5a6f77` | 5,28:1 |
| `--color-ink-pale` | `#c4ccd6` | 10,37:1 su navy |
| `--color-ink-subtle` | `#90a5b1` | 6,57:1 su navy |

Inchiostro navy-verdastro, mai nero puro. Corpo e didascalia condividono il
valore: si distinguono per corpo e contesto, non per colore.

### Accento e stato

| Token | Valore | Contrasto |
|---|---|---|
| `--color-accent` | `#d61600` | 5,28:1 su bianco, 4,94:1 su carta |
| `--color-accent-strong` | `#a81400` | uso su fondi tenui, hover |
| `--color-accent-soft` | `#fdeeea` | fondo di evidenza |
| `--color-link` | `#016bc1` | 5,42:1 su bianco |
| `--color-success` | `#00875c` | 4,55:1 su bianco |
| `--color-warning` | `#8a5c14` | uso limitato |

**Un solo rosso**, per azione e per dato. Non è decorazione: segna il punto in
cui il colore porta informazione numerica. Nei grafici indica l'eccezione, non
ogni serie: dodici barre rosse fanno un muro e tolgono al rosso il significato.

**Eccezione dichiarata**: il filtro canale lavoro/itinere tiene il colore della
serie che controlla, come impone `RULES.md`. Neutralizzarlo romperebbe la
coerenza filtro↔linea.

## Tipografia

Tre famiglie, tre ruoli. Non è varietà: è la separazione fra ciò che si legge,
ciò che si tocca e ciò che si conta.

| Famiglia | Ruolo | Uso |
|---|---|---|
| Source Serif 4 | display | titoli, prosa lunga, testate |
| DM Sans | interfaccia | bottoni, filtri, didascalie, lede, corpo |
| DM Mono | dato | ogni cifra, etichette, unità, colonne |

Prima DM Sans faceva titoli e corpo, quindi un titolo era solo un paragrafo più
grande. Il serif è ciò che rende la pagina un documento.

### Scala

| Ruolo | Classe | Valore | Peso |
|---|---|---|---|
| Hero | `.hero-title` | clamp(30–52px) | 700 |
| Titolo pagina | `.page-hero h1`, `.theme-title` | clamp(26–38px) | 600 |
| Titolo report | `.report-hero h1` | clamp(1.9–2.9rem) | 600 |
| Titolo sezione | `.doc-section-head h2` | 1.1875rem | 600 |
| Titolo blocco | `.card-title`, `.author-body h2` | 1.0625–1.5rem | 600 |
| Titolo grafico | `.chart-title` | 1.0625rem | 600 |
| Lede | `.lede`, `.theme-desc` | 0.9375rem | 400 |
| Corpo | — | 0.9375rem | 400 |
| Didascalia | `.page-kpi-note`, `.source-note` | 0.75–0.8125rem | 400 |
| Etichetta mono | `.page-kpi-label`, `.eyebrow` | 0.6875rem | 500 |
| Cifra | `.page-kpi-value`, `.kpi-card strong` | 1.35–2.05rem | 400–500 |

### Pesi: tre, non cinque

- **400** testo corrente
- **500** etichette in mono, cifre
- **600** titoli ed enfasi

Il **700** non si usa sui titoli. Nel sistema è riservato alle micro-etichette
in maiuscolo. Su un titolo alza la voce senza aggiungere informazione: sedici
widget lo usavano, e la pagina sembrava gridare tutta allo stesso volume.

### Tracking

I titoli in serif stanno a **-0.015em** (i grandi) e **-0.005em** (i blocchi).
Il tracking negativo del sans (-0.04em) non si trasferisce: a quella misura le
grazie del serif si toccano.

## Geometria e spaziatura

- **Raggi**: 0 su bottoni, input, card, ricerca e filtri. Squadrato è il segno
  di un rapporto pubblico, non di un prodotto consumer. Restano arrotondati
  solo gli elementi flottanti (il pulsante "torna su", i punti di stato).
- **Griglia**: contenitore `1312px`, gutter `48px` desktop / `24px` mobile.
  Un solo contenitore: `.shell`. Il vecchio `.container` a `48px` conviveva con
  `.shell` a `64px`, e la testata era rientrata rispetto al testo.
- **Spaziatura**: token da `--space-1` (4px) a `--space-12` (48px). Nessun
  valore in pixel nei componenti.

## Componenti

- **Testata di pagina** (`PageHero`): eyebrow mono, titolo, lede, metadati,
  hairline in chiusura. Nessuna cornice, nessun badge pieno. Un badge rosso su
  una pagina che non chiede niente è un falso allarme.
- **Fascia KPI** (`.page-kpi`): hairline verticali, nessuna scatola. Quattro
  numeri non hanno bisogno di quattro riquadri. Variante `--3` per sei voci.
- **Sezione di documento** (`.doc-section`, `.tema-panel`): hairline in alto,
  titolo, descrizione, contenuto. Stesso ritmo fra home, temi e pagine interne.
- **Grafico**: `.chart-title` in serif, tick in mono, barre squadrate, legenda
  staccata. Le rotture di serie si annotano **sotto l'asse** con `.chart-notes`,
  mai dentro l'area del grafico: dentro vengono tagliate dal bordo e coprono la
  linea.
- **Tabella** (`.report-table`): cifre tabellari, intestazione mono maiuscola,
  larghezza massima `860px`. A tutta pagina cinque colonne di valori brevi si
  sparpagliano e l'occhio salta.
- **Filtri** (`.filter-select`, `.btn-pill`): pietra a riposo, bordo inchiostro
  quando attivi. Un filtro è un filtro ovunque stia.
- **Stato** (`.bando-stato`): quadratino più parola. Il colore da solo non basta
  a chi non lo distingue, la parola da sola perde il segnale immediato.

## Accessibilità

- Testo sotto i 18px: minimo **4,5:1**. I valori dichiarati stanno nella
  tabella dei colori e vanno ricalcolati se cambia un token.
- Su fondo navy non si usa `--color-text-soft` (3,18:1): al suo posto
  `--color-ink-subtle` (6,57:1).
- Aree cliccabili: minimo **44px** su touch. Vale per i controlli (nav, campo di ricerca, filtri) sotto i 900px; i link dentro un periodo di testo ne sono esclusi, come prevede il criterio 2.5.8.
- Focus visibile: contorno 2px in `--color-accent` con offset. Il campo di ricerca dell'hero ha `outline: none` sull'`input` (per non disegnare un secondo anello dentro la cornice): il contorno va sul contenitore con `:focus-within`.
- Nessuna informazione affidata al solo colore.

## Stampa

`@media print` in fondo a `design-system.css`. I sei report sono documenti:
su carta spariscono nav, ricerca, bottoni e filtri; i link esterni stampano
l'indirizzo; la fascia navy diventa un riquadro bordato per non bruciare
inchiostro. Verificato sul report in itinere: 4 pagine leggibili.

## Audit UX dicembre 2026: cosa è cambiato e perché

Questo giro non è un restyling. Le modifiche nascono da problemi misurati sul
sito in produzione, non da un gusto diverso.

### Navigazione
Il menu era un bottone con tre linee e nessun testo: Report, Bandi, Fonti e
Progetto esistevano solo per chi indovinava che cosa contenesse. Ora si chiama
"Altro" e si apre in un pannello che dichiara le tre famiglie (Esplora,
Strumenti, Trasparenza). Il pannello ha Esc, focus trap, blocco dello scroll e
chiusura automatica al cambio pagina.

### Scala tipografica dei numeri
I KPI erano in DM Mono a 33px. A quella dimensione il mono apre un buco attorno
al separatore delle migliaia e "600.640" si legge come tre numeri. Ora sono in
sans con cifre tabellari, che tengono le colonne allineate senza il vuoto. Il
mono resta su etichette, assi e note, dove lavora.

### Colore
`#eb1600` stava a 4,23:1 sul fondo carta: le etichette in accento a 10-13px non
passavano AA. Il token è sceso a `#d61600` (5,28 su bianco, 4,94 su carta, 4,51
su pietra). La tinta è la stessa, verificata con il calcolo, non a occhio.
Le legende Recharts coloravano il testo col colore della serie: la serie grigia
finiva a 1,54:1. Ora il testo è in inchiostro e il colore resta nel campione.

### Grafici
- Le scale degli assi erano calcolate su min e max esatti (732k, 647k, 531k):
  nessuno interpola tra numeri non tondi. Ora il dominio si arrotonda a un passo
  leggibile.
- La mappa regionale non aveva scala: "più scuro" non significava niente. Ora
  sotto la mappa ci sono gli estremi reali dell'anno e i gradini di colore.
- Le liste di cause e settori avevano barre tutte in rosso pieno: sei barre
  accese tolgono al rosso il significato. La barra ora è una tinta al 38%, il
  delta porta il colore e il segno.
- Il grafico gravità usava `PALETTE.slice(0,4)`: rosso sulla classe più
  numerosa e innocua, verde sulla coda grave. Ora è una scala ordinale dal
  chiaro allo scuro, la stessa delle mappe.
- Età: sette colori per una serie sola. Ora una tinta, con la fascia più
  numerosa in inchiostro pieno (non in rosso: non è un peggioramento).
- La linea "Totale" sopra lo stack di gravità era la somma esatta delle barre.
  Rimossa: ripeteva la stessa informazione e suggeriva un secondo fenomeno.

### Pagine lunghe
`/analisi-delle-cause` è lunga sette schermate e non aveva indice. Ora ha una
barra sticky con scroll-spy. Due sezioni si chiamavano entrambe "Dove avvengono
i casi": ora dicono cosa mostrano.

### Risposta diretta e dati strutturati (GEO/AEO)
Ogni pagina tema apre con un blocco "In breve" che contiene la risposta
completa, con i numeri e il confronto. In più:
- `Dataset` JSON-LD su home, andamento, territori, comparti.
- `FAQPage` JSON-LD su andamento, territori, comparti, persone, Europa.
- `/llms.txt` con i numeri citabili, le pagine e i limiti dichiarati.
Le cifre dei dati strutturati vengono dagli stessi moduli delle pagine: un
JSON-LD che dice 1.198 quando la pagina dice 1.240 sarebbe peggio di nessuno.

### Accessibilità
- Un solo `<main>` per pagina (prima solo i report), skip-link, `aria-current`
  sull'indice.
- Sottotitoli dei grafici che spiegano come leggere due scale nello stesso
  riquadro.
- `prefers-reduced-motion` rispettato.
- Contrasti verificati con misurazione automatica su home, andamento, cause e
  report: zero violazioni.

### Date e HTML statico (dicembre 2026)

Le pagine sono ISR con `revalidate = 86_400`. Un'etichetta relativa ("oggi", "ieri") calcolata in render finisce nell'HTML e resta lì fino alla rigenerazione: il giorno dopo è falsa, e il client che la ricalcola produce un errore di idratazione. Regola: **l'HTML porta la data assoluta, il relativo compare dopo il mount**. Le funzioni stanno in `src/lib/format-date.ts`, con il fuso fissato a `Europe/Rome`, e sono coperte da `tests/format-date.test.mjs`.

## Debito dichiarato

Cose che il sistema non ha ancora e che non vanno spacciate per fatte:

1. **Stili inline.** Restano oltre mille oggetti `style={{}}` nei componenti,
   soprattutto nei grafici. Finché i token vivono dentro i componenti invece
   che nel foglio, ogni modifica costa il doppio. La migrazione va fatta a
   blocchi, partendo dai widget più visti.
2. **Dark mode.** Non esiste. Non è una dimenticanza: il sito è pensato per la
   carta, e un tema scuro richiederebbe di ricalcolare tutti i contrasti, non
   solo invertire i colori.
3. **Numerazione delle sezioni** (`/0.1`, `/0.2`): valutata, non adottata.
4. **Identità visiva propria.** Il sistema è coerente ma ancora derivato. Il
   passo successivo è scegliere una griglia editoriale di riferimento (per
   esempio una testata di data journalism) e costruire da lì, invece di
   applicare un sistema nato per un'altra azienda.

## Regole che vengono da `RULES.md`

Valgono senza eccezioni: nessun aggregato multi-anno, l'app è uno strumento di
lettura dei trend, separazione fra occasione di lavoro e itinere, coerenza
cromatica filtro↔serie, un solo design system su tutta l'app, leggibilità prima
della spettacolarità.

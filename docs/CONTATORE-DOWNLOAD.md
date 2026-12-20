# Contatore «Download serviti» delle schede

Le schede di «Raccontare per non ripetere» servono i PDF tramite la route handler
`src/app/api/schede-pdf/[slug]/route.ts`, raggiungibile dagli URL `.pdf` attuali
grazie a un rewrite in `next.config.ts`. Ogni GET reale che serve il PDF incrementa
in modo atomico la chiave Upstash `downloads:<slug>` con `INCR`.

## Comportamento

- Conta i file PDF serviti dal sito, non persone distinte; il numero è mostrato
  nella card dell'hub come «Download serviti» con nota «conteggio aggregato dei
  file PDF serviti dal sito, non persone distinte».
- Non incrementa HEAD, richieste con header `Range`, bot evidenti (User-Agent) o
  slug fuori allowlist.
- Fail-open: se Upstash non è configurato o non risponde entro 800 ms, il PDF
  viene servito comunque e il contatore non viene incrementato; l'hub mostra le
  card senza numero (nessuno zero inventato). Se Upstash risponde e non ci sono
  ancora download, il conteggio reale è 0.
- `Cache-Control: no-store` (anche `CDN-Cache-Control` e `Vercel-CDN-Cache-Control`)
  e `Accept-Ranges: none` sui PDF.
- L'hub è ISR con `revalidate = 120` secondi: un nuovo download compare nella card
  entro circa due minuti.
- Privacy: nessun cookie, nessuno script client, nessuna chiave per IP o User-Agent.
  A Upstash viene inviato solo il comando `INCR downloads:<slug>` o
  `MGET downloads:<slug1> downloads:<slug2>...`; l'identificativo dell'utente non
  lascia mai la Function. Il limite anti-abuso è in memoria per istanza (30
  incrementi al minuto per IP, hash temporaneo con sale giornaliero, nessuna
  scrittura su Redis e nessun log dell'IP).
- Regione: `regions: ["fra1"]` in `vercel.json` e `preferredRegion = "fra1"` sulla
  route handler. Su Hobby Vercel consente una sola regione, quindi `fra1` è
  impostabile senza cambio di piano.

## Passi per Damiano: collegare Upstash Redis free

1. Entra in Vercel con l'account titolare del team `dynamic1990s-projects` e apri
   il progetto `osservatorio-infortuni`.
2. Vai in **Storage** (o **Marketplace**) → **Upstash Redis** → crea un database
   con piano **Free** e regione **UE** (es. `eu-west-1` / Francoforte), la più
   vicina a `fra1`.
3. Collega il database al progetto `osservatorio-infortuni` e seleziona
   l'ambiente **Production**. L'integrazione crea le variabili d'ambiente; i nomi
   letti dal codice sono esattamente:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   Se l'integrazione creasse nomi diversi, copia i due valori in queste due
   variabili del progetto. Non serve aggiungere altro e non committare mai i valori.
4. Se modifichi variabili d'ambiente dopo un deploy, esegui un nuovo deploy di
   produzione dalla dashboard Vercel (o attendi il prossimo push su `main`) perché
   la Function legga le variabili. Il token viene usato solo lato server.
5. Verifica su produzione:
   - apri un PDF e controlla che il file si scarichi normalmente;
   - attendi fino a 2 minuti (ISR 120 s) e ricarica l'hub: nella card compare
     «Download serviti» con il numero;
   - ripeti un HEAD o una richiesta con `Range` e verifica che il numero non salga.
6. Se vuoi azzerare un conteggio, dal database Upstash elimina la chiave
   `downloads:<slug>` (es. `downloads:pulizia-macchinario-carro-mobile`).

Senza queste due variabili il sito funziona normalmente: PDF serviti e contatore
assente. Costo previsto: 0 € nei limiti Hobby + free tier Upstash; controlla limiti
e regione nel pannello Upstash al collegamento.

import { randomBytes, createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { getScheda } from "@/data/schede";
import { deveContareDownload, incrementaDownload } from "@/lib/download-counter";
import { intestazioneContentDisposition } from "@/lib/pdf-filename";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const preferredRegion = "fra1";

const CARTELLA_PDF = path.join(process.cwd(), "content", "schede-pdf");
const LIMITE_INCREMENTI_PER_MINUTO = 30;
const FINESTRA_LIMITE_MS = 60_000;

interface PdfScheda {
  nome: string;
  percorso: string;
}

interface VoceLimite {
  conteggio: number;
  scadenza: number;
}

const incrementiPerOrigine = new Map<string, VoceLimite>();
let saleGiornaliero = { giorno: "", valore: "" };

function pdfPerSlug(slug: string): PdfScheda | null {
  const scheda = getScheda(slug);
  if (!scheda) return null;
  const nome = path.basename(scheda.pdf);
  if (!nome.endsWith(".pdf")) return null;
  const nomeFile = scheda.nomeFilePdf.trim() || nome;
  return { nome: nomeFile, percorso: path.join(CARTELLA_PDF, nome) };
}

function intestazioniPdf(nome: string, lunghezza?: number): Headers {
  const headers = new Headers({
    "Content-Type": "application/pdf",
    "Content-Disposition": intestazioneContentDisposition(nome),
    "Cache-Control": "no-store",
    "CDN-Cache-Control": "no-store",
    "Vercel-CDN-Cache-Control": "no-store",
    "Accept-Ranges": "none",
    "X-Content-Type-Options": "nosniff",
  });
  if (lunghezza !== undefined) headers.set("Content-Length", String(lunghezza));
  return headers;
}

function chiaveLimite(request: Request, adesso: number): string | null {
  const inoltro = request.headers.get("x-forwarded-for");
  const ip = inoltro?.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim();
  if (!ip) return null;
  const giorno = new Date(adesso).toISOString().slice(0, 10);
  if (saleGiornaliero.giorno !== giorno) {
    saleGiornaliero = { giorno, valore: randomBytes(16).toString("hex") };
  }
  return createHash("sha256").update(`${saleGiornaliero.valore}:${ip}`).digest("hex");
}

function consentiIncremento(request: Request): boolean {
  const adesso = Date.now();
  if (incrementiPerOrigine.size > 1000) {
    for (const [chiave, voce] of incrementiPerOrigine) {
      if (voce.scadenza <= adesso) incrementiPerOrigine.delete(chiave);
    }
    if (incrementiPerOrigine.size > 5000) incrementiPerOrigine.clear();
  }
  const chiave = chiaveLimite(request, adesso);
  if (!chiave) return true;
  const voce = incrementiPerOrigine.get(chiave);
  if (!voce || voce.scadenza <= adesso) {
    incrementiPerOrigine.set(chiave, { conteggio: 1, scadenza: adesso + FINESTRA_LIMITE_MS });
    return true;
  }
  if (voce.conteggio >= LIMITE_INCREMENTI_PER_MINUTO) return false;
  voce.conteggio += 1;
  return true;
}

function rispostaNonTrovato(): Response {
  return new Response("Scheda non trovata", {
    status: 404,
    headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
  });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
): Promise<Response> {
  const { slug } = await params;
  const pdf = pdfPerSlug(slug);
  if (!pdf) return rispostaNonTrovato();

  let dati: Buffer;
  try {
    dati = await readFile(pdf.percorso);
  } catch {
    return rispostaNonTrovato();
  }

  if (deveContareDownload(request) && consentiIncremento(request)) {
    await incrementaDownload(slug);
  }

  return new Response(new Uint8Array(dati), {
    status: 200,
    headers: intestazioniPdf(pdf.nome, dati.byteLength),
  });
}

export async function HEAD(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
): Promise<Response> {
  const { slug } = await params;
  const pdf = pdfPerSlug(slug);
  if (!pdf) return rispostaNonTrovato();

  try {
    const info = await stat(pdf.percorso);
    return new Response(null, { status: 200, headers: intestazioniPdf(pdf.nome, info.size) });
  } catch {
    return rispostaNonTrovato();
  }
}

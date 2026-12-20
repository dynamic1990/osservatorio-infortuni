const CARATTERI_VIETATI_WINDOWS = /[<>:"/\\|?*\u0000-\u001F]/g;

function fallbackAscii(nome: string): string {
  const pulito = nome
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(CARATTERI_VIETATI_WINDOWS, "_")
    .replace(/[^\x20-\x7E]/g, "_")
    .replace(/\s+/g, " ")
    .trim();
  return pulito || "documento.pdf";
}

function encodeRfc5987(nome: string): string {
  return encodeURIComponent(nome).replace(
    /[!'()*]/g,
    (carattere) => `%${carattere.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

export function intestazioneContentDisposition(nome: string): string {
  const ascii = fallbackAscii(nome);
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeRfc5987(nome)}`;
}

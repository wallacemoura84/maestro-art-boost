export type Partitura = { titulo: string; url: string };
export type DriveFile = { id: string; name: string; mimeType: string; modifiedTime: string };

/** Títulos escolhidos pelo autor, na ordem em que devem aparecer. */
const CONHECIDAS: { id: string; titulo: string }[] = [
  { id: "1tg2ulIulOkog5hk6hz0ZyRybw5iCsSes", titulo: "Missa dos Santos Anjos da Guarda" },
  { id: "1lNGn8oKH-a-6NoQKt-MgPH9SRhY4KdXB", titulo: "Aleluia I" },
  { id: "1A6wV4WAwm5CPzIdLDfKJJqKDVq1tHq7K", titulo: "Salmo 24 — Recordai, Senhor, meu Deus" },
  { id: "1WsLc8a_UnzqImz0nNbe6P1nNX5GZQepn", titulo: "Salmo 32" },
  { id: "1CwDHKZpx4h34HXTFjpSBQ5vu4uPzIXDc", titulo: "Nós somos pastores" },
  { id: "1J6v_kjypCv3kM1V0aDShj8i5VA412YJF", titulo: "Do casto sois modelo" },
  { id: "1e8rEo7FA1XpKxRJo8SeUOuKrbYQxR0jy", titulo: "O Cordeiro que está no meio do trono" },
  { id: "1rihIgHgxfOW3jAmDda7PsmbdDJQScwCs", titulo: "A Virgem Forte" },
  {
    id: "1GtnXQw6Ac7VzmAoi7wSua9juW828snIe",
    titulo: "O Cordeiro que está no meio do trono (Versão de Trabalho / Cópia Crítica)",
  },
  {
    id: "1GuYcEOUU6xvaCU_9yFE151sI8juZL8l1",
    titulo: "A Virgem Forte (Versão de Trabalho / Cópia Crítica)",
  },
];

/** Arquivos da pasta que não devem aparecer (Salmo 24 só em PDF). */
const OCULTAS = new Set(["1X_5SpyQwN9h1xD2krSl4uGZ5yBnEmPJL"]);

const FORMATOS: Record<string, string> = {
  "application/x-musescore": "MuseScore",
  "text/xml": "MusicXML",
  "application/xml": "MusicXML",
  "application/vnd.recordare.musicxml+xml": "MusicXML",
  "application/vnd.recordare.musicxml": "MusicXML",
  "audio/midi": "MIDI",
};

const linkDe = (id: string) => `https://drive.google.com/file/d/${id}/view?usp=drivesdk`;

function tituloDoArquivo(file: DriveFile) {
  const base = file.name.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_+/g, " ").trim();
  const formato = FORMATOS[file.mimeType];
  return formato ? `${base} (${formato})` : base;
}

export const PARTITURAS_FIXAS: Partitura[] = CONHECIDAS.map((p) => ({
  titulo: p.titulo,
  url: linkDe(p.id),
}));

/** Partituras novas primeiro (mais recente no topo), depois as já conhecidas na ordem do autor. */
export function montarPartituras(files: DriveFile[]): Partitura[] {
  const visiveis = [...new Map(files.filter(
    (f) => !OCULTAS.has(f.id) && (
      f.mimeType === "application/pdf" ||
      (f.mimeType !== "application/vnd.google-apps.folder" && /\.(pdf|xml|musicxml|mxl|mscz|mscx)$/i.test(f.name))
    ),
  ).map((f) => [f.id, f])).values()];
  const porId = new Map(visiveis.map((f) => [f.id, f]));
  const conhecidos = new Set(CONHECIDAS.map((p) => p.id));
  const novas = visiveis
    .filter((f) => !conhecidos.has(f.id))
    .sort((a, b) => b.modifiedTime.localeCompare(a.modifiedTime))
    .map((f) => ({ titulo: tituloDoArquivo(f), url: linkDe(f.id) }));
  const antigas = CONHECIDAS.filter((p) => porId.has(p.id)).map((p) => ({
    titulo: p.titulo,
    url: linkDe(p.id),
  }));
  return [...novas, ...antigas];
}

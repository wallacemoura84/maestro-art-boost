import { montarPartituras, type DriveFile } from "./partituras";

const PASTA_COMPOSICOES = "1NkD7fm0SRPCgLZfYa27oUm2fVocImdYH";
const PASTA_PARTITURAS = "10Yq1JudanlDWmg-p_mfHM0V5wIYbf93p";
const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_drive/drive/v3";

export async function buscarPartituras(lovableKey: string, driveKey: string) {
  const files: DriveFile[] = [];
  let pageToken: string | undefined;
  do {
    const params = new URLSearchParams({
      q: `('${PASTA_COMPOSICOES}' in parents or '${PASTA_PARTITURAS}' in parents) and trashed = false and mimeType != 'application/vnd.google-apps.folder'`,
      fields: "nextPageToken,files(id,name,mimeType,modifiedTime)",
      pageSize: "1000",
    });
    if (pageToken) params.set("pageToken", pageToken);
    const response = await fetch(`${GATEWAY_URL}/files?${params}`, {
      headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": driveKey },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      throw new Error(`Drive request failed [${response.status}]: ${await response.text()}`);
    }
    const body = (await response.json()) as { files?: DriveFile[]; nextPageToken?: string };
    files.push(...(Array.isArray(body.files) ? body.files : []));
    pageToken = body.nextPageToken;
  } while (pageToken);
  return montarPartituras(files);
}
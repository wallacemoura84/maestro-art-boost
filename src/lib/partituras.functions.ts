import { createServerFn } from "@tanstack/react-start";
import { montarPartituras, PARTITURAS_FIXAS, type DriveFile, type Partitura } from "./partituras";

const PASTA_PARTITURAS = "10Yq1JudanlDWmg-p_mfHM0V5wIYbf93p";
const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_drive/drive/v3";
let cached: { expires: number; partituras: Partitura[] } | undefined;

export const getPartituras = createServerFn({ method: "GET" }).handler(async () => {
  if (cached && cached.expires > Date.now()) return cached.partituras;

  try {
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const driveKey = process.env["GOOGLE_DRIVE_API_KEY"];
    if (!lovableKey || !driveKey) throw new Error("Google Drive connection is not configured");

    const params = new URLSearchParams({
      q: `'${PASTA_PARTITURAS}' in parents and trashed = false`,
      fields: "files(id,name,mimeType,modifiedTime)",
      pageSize: "1000",
    });
    const response = await fetch(`${GATEWAY_URL}/files?${params}`, {
      headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": driveKey },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      throw new Error(`Drive request failed [${response.status}]: ${await response.text()}`);
    }
    const body = (await response.json()) as { files?: DriveFile[] };
    const partituras = montarPartituras(Array.isArray(body.files) ? body.files : []);
    if (partituras.length === 0) throw new Error("Drive folder returned no scores");

    cached = { partituras, expires: Date.now() + 10 * 60_000 };
    return partituras;
  } catch (error) {
    console.error("[partituras]", error);
    return cached?.partituras ?? PARTITURAS_FIXAS;
  }
});

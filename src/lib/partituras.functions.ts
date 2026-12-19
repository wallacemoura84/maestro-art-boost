import { createServerFn } from "@tanstack/react-start";
import { PARTITURAS_FIXAS } from "./partituras";

export const getPartituras = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const driveKey = process.env["GOOGLE_DRIVE_API_KEY"];
    if (!lovableKey || !driveKey) throw new Error("Google Drive connection is not configured");

    const { buscarPartituras } = await import("./partituras.server");
    return await buscarPartituras(lovableKey, driveKey);
  } catch (error) {
    console.error("[partituras]", error);
    return PARTITURAS_FIXAS;
  }
});

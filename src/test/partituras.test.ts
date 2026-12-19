import { describe, expect, it } from "vitest";
import { montarPartituras } from "@/lib/partituras";

const f = (id: string, name: string, mimeType = "application/pdf", modifiedTime = "2026-01-01T00:00:00Z") => ({
  id, name, mimeType, modifiedTime,
});

describe("montarPartituras", () => {
  it("mostra arquivos novos da pasta, os mais recentes primeiro", () => {
    const r = montarPartituras([
      f("1lNGn8oKH-a-6NoQKt-MgPH9SRhY4KdXB", "Aleluia I.pdf"),
      f("novo1", "Te Deum - partitura e letra.pdf", "application/pdf", "2026-10-31T00:00:00Z"),
      f("novo2", "Sl. 88 (89) - Ó Senhor, eu cantarei.pdf", "application/pdf", "2026-12-19T00:00:00Z"),
    ]);
    expect(r.map((p) => p.titulo)).toEqual([
      "Sl. 88 (89) - Ó Senhor, eu cantarei",
      "Te Deum - partitura e letra",
      "Aleluia I",
    ]);
    expect(r[0]?.url).toBe("https://drive.google.com/file/d/novo2/view?usp=drivesdk");
  });

  it("mostra o Salmo 24 apenas em PDF e ignora subpastas", () => {
    const r = montarPartituras([
      f("1A6wV4WAwm5CPzIdLDfKJJqKDVq1tHq7K", "Salmo 24 - Recordai, Senhor, meu Deus.pdf"),
      f("1X_5SpyQwN9h1xD2krSl4uGZ5yBnEmPJL", "Salmo 24 - Recordai, Senhor, meu Deus.png", "image/png"),
      f("pasta", "Rascunhos", "application/vnd.google-apps.folder"),
    ]);
    expect(r.map((p) => p.titulo)).toEqual(["Salmo 24 — Recordai, Senhor, meu Deus"]);
  });
});

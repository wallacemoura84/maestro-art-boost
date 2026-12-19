import { afterEach, describe, expect, it, vi } from "vitest";
import { buscarPartituras } from "@/lib/partituras.server";

const file = (id: string) => ({ id, name: `${id}.pdf`, mimeType: "application/pdf", modifiedTime: "2026-12-19T00:00:00Z" });
afterEach(() => vi.unstubAllGlobals());

describe("atualização do Drive", () => {
  it("consulta Composições e Partituras e continua nas próximas páginas", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ files: [file("raiz")], nextPageToken: "segunda" }))
      .mockResolvedValueOnce(Response.json({ files: [file("subpasta")] }));
    vi.stubGlobal("fetch", fetchMock);
    expect((await buscarPartituras("test", "test")).map((p) => p.titulo)).toEqual(["raiz", "subpasta"]);
    const params = new URL(String(fetchMock.mock.calls[0]?.[0])).searchParams;
    expect(params.get("q")).toBe("('1NkD7fm0SRPCgLZfYa27oUm2fVocImdYH' in parents or '10Yq1JudanlDWmg-p_mfHM0V5wIYbf93p' in parents) and trashed = false and mimeType != 'application/vnd.google-apps.folder'");
    expect(new URL(String(fetchMock.mock.calls[1]?.[0])).searchParams.get("pageToken")).toBe("segunda");
  });

  it("uma nova consulta recebe os novos envios sem usar lista antiga", async () => {
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(Response.json({ files: [file("antiga")] }))
      .mockResolvedValueOnce(Response.json({ files: [file("antiga"), file("nova")] })));
    expect(await buscarPartituras("test", "test")).toHaveLength(1);
    expect((await buscarPartituras("test", "test")).map((p) => p.titulo)).toContain("nova");
  });

  it("preserva o erro do Drive para diagnóstico", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("indisponível", { status: 503 })));
    await expect(buscarPartituras("test", "test")).rejects.toThrow("Drive request failed [503]: indisponível");
  });
});